//! Desktop updates: check, download in the background, install when asked.
//!
//! This module owns the update state. The UI only mirrors it (`updater_state`
//! and the `updater://state` event), so reloading the window never loses a
//! download. See docs/DESKTOP_UPDATES.md.

use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    sync::{Mutex, MutexGuard},
    thread,
    time::Duration,
};

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager, State, Url, Wry};
use tauri_plugin_updater::{Error as PluginError, Update, UpdaterExt};

const STATE_EVENT: &str = "updater://state";
const CHANNEL_PLACEHOLDER: &str = "{{channel}}";
/// `CHANNEL_PLACEHOLDER` once it has been through URL parsing.
const CHANNEL_PLACEHOLDER_ENCODED: &str = "%7B%7Bchannel%7D%7D";

const FIRST_CHECK_DELAY: Duration = Duration::from_secs(20);
const CHECK_INTERVAL: Duration = Duration::from_secs(4 * 60 * 60);
const CHECK_TIMEOUT: Duration = Duration::from_secs(30);
const CONNECT_TIMEOUT: Duration = Duration::from_secs(20);
/// Longest silence accepted during a download, not a limit on its total time.
const STALL_TIMEOUT: Duration = Duration::from_secs(60);
const DOWNLOAD_RETRY_DELAYS: [Duration; 2] = [Duration::from_secs(5), Duration::from_secs(30)];

const CACHE_DIR: &str = "updates";
const CACHE_EXTENSION: &str = "package";
const LOG_FILE: &str = "updater.log";
const MAX_LOG_BYTES: u64 = 64 * 1024;

/// Platforms whose automatic updates are switched on. macOS and Linux still
/// build and run; add them here once their release jobs publish manifests.
const PLATFORM_ENABLED: bool = cfg!(all(target_os = "windows", target_arch = "x86_64"));

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
enum Phase {
    Idle,
    Checking,
    UpToDate,
    Available,
    Downloading,
    Ready,
    Installing,
}

/// Why something failed, as a stable code the UI turns into a message.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Failure {
    Network,
    Server,
    Verification,
    Storage,
    Install,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
struct AvailableUpdate {
    version: String,
    notes: Option<String>,
    published_at: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    supported: bool,
    channel: &'static str,
    current_version: String,
    phase: Phase,
    update: Option<AvailableUpdate>,
    downloaded_bytes: u64,
    total_bytes: Option<u64>,
    /// The last failure, cleared when the user or the schedule tries again.
    failure: Option<Failure>,
    /// Whether the user asked for the current check; quiet checks stay quiet.
    manual: bool,
    last_checked_at: Option<u64>,
}

struct Inner {
    snapshot: Snapshot,
    update: Option<Update>,
}

pub struct UpdaterState(Mutex<Inner>);

impl UpdaterState {
    fn lock(&self) -> MutexGuard<'_, Inner> {
        self.0
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    fn snapshot(&self) -> Snapshot {
        self.lock().snapshot.clone()
    }

    /// Changes the state and tells the UI.
    fn change(&self, app: &AppHandle, apply: impl FnOnce(&mut Inner)) {
        let snapshot = {
            let mut inner = self.lock();
            apply(&mut inner);
            inner.snapshot.clone()
        };
        let _ = app.emit(STATE_EVENT, snapshot);
    }

    /// Moves to `next` only when `allowed` accepts the current phase, so two
    /// checks, downloads or installs can never run at once.
    fn begin(&self, app: &AppHandle, next: Phase, manual: bool, allowed: &[Phase]) -> bool {
        let snapshot = {
            let mut inner = self.lock();
            if !allowed.contains(&inner.snapshot.phase) {
                return false;
            }
            inner.snapshot.phase = next;
            inner.snapshot.failure = None;
            inner.snapshot.manual = manual;
            inner.snapshot.clone()
        };
        let _ = app.emit(STATE_EVENT, snapshot);
        true
    }
}

/// Stable builds have plain versions (2.8.0); anything with a pre-release part
/// (2.8.0-beta.1) is a beta build. The release scripts use the same rule.
fn channel_for(is_prerelease: bool) -> &'static str {
    if is_prerelease {
        "beta"
    } else {
        "stable"
    }
}

fn endpoint_for_channel(template: &str, channel: &str) -> String {
    template
        .replace(CHANNEL_PLACEHOLDER, channel)
        .replace(CHANNEL_PLACEHOLDER_ENCODED, channel)
}

/// Debug builds never update, unless both variables below are set to test the
/// flow against a local server. Release builds ignore them.
#[cfg(debug_assertions)]
fn test_override() -> Option<(String, String)> {
    Some((
        std::env::var("SSS_UPDATER_TEST_ENDPOINT").ok()?,
        std::env::var("SSS_UPDATER_TEST_PUBKEY").ok()?,
    ))
}

#[cfg(not(debug_assertions))]
fn test_override() -> Option<(String, String)> {
    None
}

struct Source {
    endpoints: Vec<String>,
    pubkey: String,
}

fn source(app: &AppHandle) -> Option<Source> {
    if let Some((endpoint, pubkey)) = test_override() {
        return Some(Source {
            endpoints: vec![endpoint],
            pubkey,
        });
    }
    if cfg!(debug_assertions) || !PLATFORM_ENABLED {
        return None;
    }
    let config = app.config().plugins.0.get("updater")?;
    let pubkey = config.get("pubkey")?.as_str()?.trim().to_owned();
    let endpoints: Vec<String> = config
        .get("endpoints")?
        .as_array()?
        .iter()
        .filter_map(|endpoint| endpoint.as_str().map(str::to_owned))
        .collect();
    (!pubkey.is_empty() && !endpoints.is_empty()).then_some(Source { endpoints, pubkey })
}

fn classify(error: &PluginError) -> Failure {
    match error {
        PluginError::Reqwest(_) | PluginError::Network(_) => Failure::Network,
        PluginError::Minisign(_)
        | PluginError::Base64(_)
        | PluginError::SignatureUtf8(_)
        | PluginError::SignedVersionMismatch { .. }
        | PluginError::MissingSignedVersion => Failure::Verification,
        PluginError::Io(_) => Failure::Storage,
        _ => Failure::Server,
    }
}

fn describe(update: &Update) -> AvailableUpdate {
    AvailableUpdate {
        version: update.version.clone(),
        notes: update
            .body
            .as_deref()
            .map(str::trim)
            .filter(|notes| !notes.is_empty())
            .map(str::to_owned),
        published_at: update
            .raw_json
            .get("pub_date")
            .and_then(|date| date.as_str())
            .map(str::to_owned),
    }
}

// --- Downloaded packages ---------------------------------------------------
// Kept in their own folder inside the app's cache directory. Nothing else in
// that directory (WebView storage included) is ever read or removed here.

fn cache_dir(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_cache_dir()
        .ok()
        .map(|dir| dir.join(CACHE_DIR))
}

fn package_path(dir: &Path, version: &str) -> PathBuf {
    dir.join(format!("{version}.{CACHE_EXTENSION}"))
}

/// Writes through a temporary file, so an interrupted write is never mistaken
/// for a complete package.
fn save_package(dir: &Path, version: &str, bytes: &[u8]) -> std::io::Result<()> {
    fs::create_dir_all(dir)?;
    let partial = dir.join(format!("{version}.partial"));
    fs::write(&partial, bytes)?;
    fs::rename(&partial, package_path(dir, version))
}

/// Removes every downloaded package except the one for `keep`.
fn clear_packages(dir: &Path, keep: Option<&str>) {
    let kept = keep.map(|version| package_path(dir, version));
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for path in entries.flatten().map(|entry| entry.path()) {
        let ours = path
            .extension()
            .is_some_and(|extension| extension == CACHE_EXTENSION || extension == "partial");
        if ours && Some(&path) != kept.as_ref() {
            let _ = fs::remove_file(path);
        }
    }
}

/// The already downloaded package for this update, if it is still intact.
fn cached_package(app: &AppHandle, update: &Update) -> Option<Vec<u8>> {
    let bytes = fs::read(package_path(&cache_dir(app)?, &update.version)).ok()?;
    update.verify(&bytes).ok()?;
    Some(bytes)
}

// --- Steps -----------------------------------------------------------------

async fn find_update(app: &AppHandle) -> Result<Option<Update>, Failure> {
    let source = source(app).ok_or(Failure::Server)?;
    let channel = channel_for(!app.package_info().version.pre.is_empty());
    let endpoints = source
        .endpoints
        .iter()
        .map(|endpoint| Url::parse(&endpoint_for_channel(endpoint, channel)))
        .collect::<Result<Vec<_>, _>>()
        .map_err(|_| Failure::Server)?;

    let on_beta = channel == "beta";
    app.updater_builder()
        .endpoints(endpoints)
        .map_err(|error| classify(&error))?
        .pubkey(source.pubkey)
        .timeout(CHECK_TIMEOUT)
        // Newer versions only. A stable build also refuses a pre-release, even
        // if one were ever published to the stable manifest by mistake.
        .version_comparator(move |current, release| {
            release.version > current && (on_beta || release.version.pre.is_empty())
        })
        .configure_client(|client| {
            client
                .connect_timeout(CONNECT_TIMEOUT)
                .read_timeout(STALL_TIMEOUT)
        })
        .build()
        .map_err(|error| classify(&error))?
        .check()
        .await
        .map_err(|error| {
            log_failure(app, "check", &error);
            classify(&error)
        })
}

/// Keeps a short history next to the packages, because a released Windows app
/// has no console to print to.
fn log_failure(app: &AppHandle, step: &str, error: &dyn std::fmt::Display) {
    eprintln!("[updater] {step} failed: {error}");
    let Some(dir) = cache_dir(app) else { return };
    let path = dir.join(LOG_FILE);
    let too_big = fs::metadata(&path).is_ok_and(|file| file.len() > MAX_LOG_BYTES);
    let _ = fs::create_dir_all(&dir);
    let file = fs::OpenOptions::new()
        .create(true)
        .write(true)
        .append(!too_big)
        .truncate(too_big)
        .open(path);
    if let Ok(mut file) = file {
        let version = &app.package_info().version;
        let at = now_ms().unwrap_or_default() / 1000;
        let _ = writeln!(file, "unix={at} version={version} {step} failed: {error}");
    }
}

fn now_ms() -> Option<u64> {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .ok()
        .map(|elapsed| elapsed.as_millis() as u64)
}

/// Checks for an update. Returns whether one is waiting to be downloaded.
async fn check(app: &AppHandle, manual: bool) -> bool {
    let state = app.state::<UpdaterState>();
    let previous = state.snapshot().phase;
    let startable = [Phase::Idle, Phase::UpToDate, Phase::Available, Phase::Ready];
    if !state.begin(app, Phase::Checking, manual, &startable) {
        return false;
    }

    let found = find_update(app).await;
    let ready = match &found {
        Ok(Some(update)) => {
            let ready = cached_package(app, update).is_some();
            if let Some(dir) = cache_dir(app) {
                clear_packages(&dir, ready.then_some(update.version.as_str()));
            }
            ready
        }
        Ok(None) => {
            // Also removes the package of the version that is now running.
            if let Some(dir) = cache_dir(app) {
                clear_packages(&dir, None);
            }
            false
        }
        Err(_) => false,
    };

    let mut needs_download = false;
    state.change(app, |inner| {
        let snapshot = &mut inner.snapshot;
        match found {
            Ok(Some(update)) => {
                snapshot.phase = if ready {
                    Phase::Ready
                } else {
                    Phase::Available
                };
                snapshot.update = Some(describe(&update));
                snapshot.last_checked_at = now_ms();
                needs_download = !ready;
                inner.update = Some(update);
            }
            Ok(None) => {
                snapshot.phase = Phase::UpToDate;
                snapshot.update = None;
                snapshot.last_checked_at = now_ms();
                inner.update = None;
            }
            // Being offline must not hide an update that is already waiting.
            Err(failure) => {
                snapshot.phase = previous;
                snapshot.failure = Some(failure);
            }
        }
    });
    needs_download
}

/// Downloads the update found by `check` and keeps the verified package.
async fn download(app: &AppHandle, manual: bool) {
    let state = app.state::<UpdaterState>();
    if !state.begin(app, Phase::Downloading, manual, &[Phase::Available]) {
        return;
    }
    let Some(update) = state.lock().update.clone() else {
        state.change(app, |inner| inner.snapshot.phase = Phase::Idle);
        return;
    };

    let mut delays = DOWNLOAD_RETRY_DELAYS.iter();
    let outcome = loop {
        match download_once(app, &update).await {
            // Only a dropped connection is worth repeating by itself.
            Err(Failure::Network) => match delays.next() {
                Some(delay) => {
                    let delay = *delay;
                    let _ =
                        tauri::async_runtime::spawn_blocking(move || thread::sleep(delay)).await;
                }
                None => break Err(Failure::Network),
            },
            other => break other,
        }
    };

    state.change(app, |inner| match outcome {
        Ok(()) => inner.snapshot.phase = Phase::Ready,
        Err(failure) => {
            inner.snapshot.phase = Phase::Available;
            inner.snapshot.failure = Some(failure);
        }
    });
}

async fn download_once(app: &AppHandle, update: &Update) -> Result<(), Failure> {
    let state = app.state::<UpdaterState>();
    state.change(app, |inner| {
        inner.snapshot.downloaded_bytes = 0;
        inner.snapshot.total_bytes = None;
    });

    let mut received: u64 = 0;
    let mut reported: u64 = 0;
    // `download` checks the signature before returning the bytes.
    let bytes = update
        .download(
            |chunk, total| {
                received += chunk as u64;
                // About a hundred UI updates per download, not one per chunk.
                let step = total.map_or(512 * 1024, |total| (total / 100).max(1));
                if received - reported >= step || Some(received) == total {
                    reported = received;
                    state.change(app, |inner| {
                        inner.snapshot.downloaded_bytes = received;
                        inner.snapshot.total_bytes = total;
                    });
                }
            },
            || {},
        )
        .await
        .map_err(|error| {
            log_failure(app, "download", &error);
            classify(&error)
        })?;

    let dir = cache_dir(app).ok_or(Failure::Storage)?;
    save_package(&dir, &update.version, &bytes).map_err(|error| {
        log_failure(app, "saving the package", &error);
        Failure::Storage
    })?;
    clear_packages(&dir, Some(&update.version));
    Ok(())
}

async fn check_and_download(app: &AppHandle, manual: bool) {
    if check(app, manual).await {
        download(app, manual).await;
    }
}

/// Registers the state and starts the background schedule.
pub fn setup(app: &AppHandle) {
    let supported = source(app).is_some();
    let version = &app.package_info().version;
    app.manage(UpdaterState(Mutex::new(Inner {
        snapshot: Snapshot {
            supported,
            channel: channel_for(!version.pre.is_empty()),
            current_version: version.to_string(),
            phase: Phase::Idle,
            update: None,
            downloaded_bytes: 0,
            total_bytes: None,
            failure: None,
            manual: false,
            last_checked_at: None,
        },
        update: None,
    })));

    if !supported {
        return;
    }
    let app = app.clone();
    thread::spawn(move || {
        thread::sleep(FIRST_CHECK_DELAY);
        loop {
            tauri::async_runtime::block_on(check_and_download(&app, false));
            thread::sleep(CHECK_INTERVAL);
        }
    });
}

// --- Commands --------------------------------------------------------------

#[tauri::command]
pub fn updater_state(state: State<'_, UpdaterState>) -> Snapshot {
    state.snapshot()
}

/// Looks for an update and downloads it. Also the "try again" action.
#[tauri::command]
pub async fn updater_check(app: AppHandle<Wry>) {
    if app.state::<UpdaterState>().snapshot().supported {
        check_and_download(&app, true).await;
    }
}

/// Installs the downloaded update and restarts. Only ever called after the
/// user chose to restart. On Windows this does not return when it succeeds:
/// the installer takes over and reopens the app.
#[tauri::command]
pub async fn updater_install(app: AppHandle<Wry>) -> Result<(), Failure> {
    let state = app.state::<UpdaterState>();
    if !state.begin(&app, Phase::Installing, true, &[Phase::Ready]) {
        return Err(Failure::Install);
    }

    let update = state.lock().update.clone();
    let package = update
        .as_ref()
        .and_then(|update| cached_package(&app, update));
    let (Some(update), Some(package)) = (update, package) else {
        // The file was removed or altered since the download: fetch it again.
        state.change(&app, |inner| {
            inner.snapshot.phase = Phase::Available;
            inner.snapshot.failure = Some(Failure::Verification);
        });
        return Err(Failure::Verification);
    };

    if let Err(error) = update.install(package) {
        log_failure(&app, "install", &error);
        state.change(&app, |inner| {
            inner.snapshot.phase = Phase::Ready;
            inner.snapshot.failure = Some(Failure::Install);
        });
        return Err(Failure::Install);
    }
    app.restart();
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("sss-updater-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        dir
    }

    #[test]
    fn channel_follows_the_version() {
        assert_eq!(channel_for(false), "stable");
        assert_eq!(channel_for(true), "beta");
    }

    #[test]
    fn endpoint_uses_the_channel_and_keeps_plugin_variables() {
        let template = "https://u.example/channels/{{channel}}/{{target}}-{{arch}}/latest.json";
        assert_eq!(
            endpoint_for_channel(template, "beta"),
            "https://u.example/channels/beta/{{target}}-{{arch}}/latest.json"
        );
        let parsed = Url::parse(template).unwrap();
        assert!(endpoint_for_channel(parsed.as_str(), "stable").contains("/channels/stable/"));
    }

    #[test]
    fn clearing_keeps_the_current_package_and_unrelated_files() {
        let dir = temp_dir("clear");
        save_package(&dir, "2.8.0", b"old").unwrap();
        save_package(&dir, "2.9.0", b"new").unwrap();
        fs::write(dir.join("2.9.1.partial"), b"half").unwrap();
        fs::write(dir.join("other.txt"), b"keep").unwrap();

        clear_packages(&dir, Some("2.9.0"));

        assert!(!package_path(&dir, "2.8.0").exists());
        assert!(!dir.join("2.9.1.partial").exists());
        assert_eq!(fs::read(package_path(&dir, "2.9.0")).unwrap(), b"new");
        assert!(dir.join("other.txt").exists());
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn config_has_an_endpoint_per_channel_and_platform() {
        let config: serde_json::Value =
            serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        assert_eq!(config["identifier"], "com.sss.app");
        let endpoint = config["plugins"]["updater"]["endpoints"][0]
            .as_str()
            .unwrap();
        assert!(endpoint.starts_with("https://"));
        for variable in ["{{channel}}", "{{target}}", "{{arch}}"] {
            assert!(endpoint.contains(variable), "{variable} missing");
        }
    }
}
