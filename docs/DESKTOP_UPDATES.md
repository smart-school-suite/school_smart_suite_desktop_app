# Desktop releases and automatic updates

How a version tag becomes an update on users' computers, what must be set up
once, and what to do when something goes wrong.

**Automatic updates are active for Windows x64 only.** macOS and Linux still
build, without automatic updates.

- [1. How it works](#1-how-it-works)
- [2. One-time setup](#2-one-time-setup)
- [3. Publishing a release](#3-publishing-a-release)
- [4. Moving existing users to the updater](#4-moving-existing-users-to-the-updater)
- [5. Withdrawing a bad release](#5-withdrawing-a-bad-release)
- [6. The updater signing key](#6-the-updater-signing-key)
- [7. Windows code signing](#7-windows-code-signing)
- [8. User data and saved state](#8-user-data-and-saved-state)
- [9. Troubleshooting](#9-troubleshooting)
- [10. Enabling macOS and Linux](#10-enabling-macos-and-linux)
- [11. Testing the updater locally](#11-testing-the-updater-locally)

## 1. How it works

```
git tag v2.8.0  ->  GitHub Actions  ->  Cloudflare R2  ->  installed apps
                    check, build,       installer first,   check, download,
                    sign, verify        manifest last      verify, ask, install
```

| Part | Where |
| --- | --- |
| Check, download, cache, install | `src-tauri/src/updater.rs` |
| Notice, settings card, restart dialog | `src/components/DesktopUpdate/` |
| Public key and update address | `src-tauri/tauri.conf.json`, `plugins.updater` |
| Release workflow | `.github/workflows/release.yml` |
| Release scripts and their tests | `scripts/release/` (`npm run test:release`) |

**In the app.** It checks 20 seconds after starting and then every 4 hours,
downloads in the background, and shows a small notice. Users can also check in
Settings > General Settings. Nothing is installed until the user confirms the
restart. A finished download is kept, so it is not downloaded again after a
restart. Its signature is checked after the download and again before installing.

**Channels.** The version alone decides the channel, in the workflow and in the app:

| Tag | Channel | Offered to |
| --- | --- | --- |
| `v2.8.0` | Stable | Everyone |
| `v2.8.0-beta.1` | Beta | Only computers running a beta |

- An app running a stable version reads only the stable manifest. It also
  refuses any beta version, even if one were put there by mistake.
- To join the beta, install a beta by hand from its GitHub Release.
- Beta users also receive newer stable releases. That puts them back on stable;
  to test the next beta they install it by hand again.

**In the bucket.**

```
desktop/releases/v2.8.0/windows-x86_64/sss_2.8.0_x64-setup.exe      permanent, never changes
desktop/releases/v2.8.0/windows-x86_64/sss_2.8.0_x64-setup.exe.sig
desktop/releases/v2.8.0/windows-x86_64/manifest.json                kept for withdrawing a release
desktop/channels/stable/windows-x86_64/latest.json                  what installed apps read
desktop/channels/beta/windows-x86_64/latest.json
```

Each platform has its own manifest, so a platform added later cannot affect
the others.

## 2. One-time setup

Nothing in this section has been done by the code. Until steps 1 to 4 are
complete, the workflow stops at "Check the release" and lists what is missing.

### Step 1: create the updater signing key

On a trusted computer, not in CI or a shared machine:

```bash
npm ci
```

```bash
npm run release:keygen
```

It asks for a password, writes the private key to
`~/.smart-school-suite/desktop-updater.key`, and puts the public key into
`src-tauri/tauri.conf.json`. Then:

1. Back up the key file and its password (see [section 6](#6-the-updater-signing-key)).
2. Commit and merge the `tauri.conf.json` change. The public key is not secret.

### Step 2: create the R2 bucket

In the Cloudflare dashboard, under R2:

1. Create a bucket only for desktop releases, for example
   `smart-school-suite-desktop-releases`. Do not reuse the bucket that holds
   avatars, logos and event images.
2. Leave the public `r2.dev` address off. It is rate-limited and meant for testing.
3. Create an API token with **Object Read & Write**, limited to **this bucket
   only**. Note the access key ID, the secret access key and the S3 endpoint
   (`https://<account-id>.r2.cloudflarestorage.com`).

### Step 3: connect the domain

In the bucket's settings, add the custom domain `updates.smartschoolsuite.com`
and wait until it shows as active. The domain must be managed by the same
Cloudflare account.

This address is an assumption: nobody has confirmed that it is available. To
use another one, change `plugins.updater.endpoints` in `tauri.conf.json`
**before the first release**, because installed apps keep the address they were
built with. The release scripts read it from there too.

No cache rules are needed: installers are sent with a one-year cache lifetime
and manifests with `no-cache`. If the zone has a rule that caches everything
or shows a bot challenge, exclude this hostname.

### Step 4: add the GitHub settings

In the desktop repository: Settings > Secrets and variables > Actions.

| Name | Kind | Value |
| --- | --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | Secret | Content of the private key file |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Secret | Its password |
| `R2_RELEASES_ACCESS_KEY_ID` | Secret | From step 2 |
| `R2_RELEASES_SECRET_ACCESS_KEY` | Secret | From step 2 |
| `R2_RELEASES_BUCKET` | Variable | Bucket name |
| `R2_RELEASES_ENDPOINT` | Variable | S3 endpoint |

Recommended: add a repository ruleset that limits who can create `v*` tags.
Whoever can push a tag can send an update to every user.

### Step 5 (optional): Windows code signing

See [section 7](#7-windows-code-signing). Updates work without it, but
Windows may warn users when they run the installer.

## 3. Publishing a release

1. Merge the changes into `master`.
2. Tag the commit. The tag message becomes the release notes in the app; lines
   starting with `-` are shown as a list.

   Stable:

   ```bash
   git tag -a v2.8.0 -m "Automatic updates" -m "- The app now updates itself"
   ```

   ```bash
   git push origin v2.8.0
   ```

   Beta:

   ```bash
   git tag -a v2.9.0-beta.1 -m "Exam timetable preview" -m "- New hall groups"
   ```

   ```bash
   git push origin v2.9.0-beta.1
   ```

3. Follow the run in the Actions tab.

Only `vX.Y.Z` and `vX.Y.Z-beta.N` are accepted. The workflow sets the version
in every file from the tag; nothing has to be edited by hand.

What the workflow guarantees:

- A failed build, missing file or wrong signature publishes nothing.
- Installed apps hear about a release only after its installer was downloaded
  back from the public address and matched the built file.
- Published files are never replaced, and a channel never moves to an older version.

**If the Publish job fails**, use "Re-run failed jobs". It continues with the
same installer. Do not re-run all jobs: a new build is a different file and is
refused. Tag a new version instead.

**macOS and Linux installers:** after the release is published, open Actions >
Release > Run workflow and enter the tag. The `.dmg`, `.deb` and `.AppImage`
files are added to that GitHub Release. This needs a tag made with this
workflow (v2.8.0 or later).

## 4. Moving existing users to the updater

Versions up to 2.7.0 have no updater, so they need one last manual install.

1. Finish the setup and publish a beta, e.g. `v2.8.0-beta.1`. Install it on a
   Windows computer that already has 2.7.0 and sign-in data. Check that the app
   opens signed in, with its settings, and appears once in Installed apps.
2. Publish `v2.8.0-beta.2` and let that computer update itself. This proves the
   whole chain before any user depends on it.
3. Publish `v2.8.0`.
4. Send users the installer from the GitHub Release or its permanent address:
   `https://updates.smartschoolsuite.com/desktop/releases/v2.8.0/windows-x86_64/sss_2.8.0_x64-setup.exe`
5. Users close the app and run the installer. They must **not** uninstall
   first, and if asked about the existing version they should not choose to
   delete application data.
6. From then on, updates arrive by themselves. Settings > General Settings
   shows the version and "Check for updates".

The installer replaces the existing installation because the product name
(`sss`), identifier (`com.sss.app`), publisher and per-user install folder
(`%LOCALAPPDATA%\sss`) are unchanged. **Do not change any of them, and do not
set `bundle.publisher`**: it is part of the Windows registry keys that find the
existing installation.

**Users of the 2025 `.msi` files (1.x):** that installer was per-machine. The
new one detects it and offers to remove it, which needs administrator rights.
Test this on one such computer first.

## 5. Withdrawing a bad release

Best fix: publish a higher version. Installed apps never go back to an older one.

To stop more users from getting a release while you prepare it, download
`manifest.json` of the last good version from the bucket and upload it as
`latest.json` in both channels:

- from `desktop/releases/v2.8.0/windows-x86_64/manifest.json`
- to `desktop/channels/stable/windows-x86_64/latest.json`
- and `desktop/channels/beta/windows-x86_64/latest.json`

Set its `Cache-Control` to `no-cache`. Users who already installed the bad
version stay on it until the next higher version.

## 6. The updater signing key

Tauri refuses any update that is not signed with the key matching the public
key inside the installed app. This is separate from Windows code signing.

- **Where it lives:** GitHub Actions secrets, plus your offline backups.
  Never in the repository, the app, chat or email.
- **Backup:** keep the key file and its password in two places, for example a
  password manager and an encrypted offline drive. GitHub never shows a secret
  again, so it is not a backup. At least two people should have access.
- **If it is lost:** installed apps can never be updated again. Users must
  install a version with a new key by hand, as in section 4.
- **If it leaks:** the attacker also needs write access to the bucket or domain.
  Replace the R2 token at once, then rotate the key.

**Rotating the key.** An app accepts exactly one key, so:

1. Create a new key pair: clear `pubkey` in `tauri.conf.json`, move the old key
   file away, and run `npm run release:keygen`.
2. Publish one bridge version that contains the **new** public key but is signed
   with the **old** private key. The workflow refuses this on purpose, since it
   checks against the key in the app, so it needs a deliberate one-off change.
3. Wait until users have the bridge version, then sign with the new key.
   Anyone who skipped it has to install by hand.

**Signed versions.** `requireSignedVersion` is on: a signature is valid only for
the version it was made for, so an old installer cannot be offered as a new one.

## 7. Windows code signing

**Current state: prepared, not active.** Without a certificate the installer
has no publisher name and SmartScreen can warn users. A certificate shows your
name, and warnings fade as the certificate gains reputation; no certificate
type removes them instantly.

New certificates keep their private key in certified hardware or a cloud
service, so a `.pfx` file in GitHub is no longer an option. Choose one:

| Option | Notes |
| --- | --- |
| Azure Artifact Signing (formerly Trusted Signing) | Supported by the workflow. Low monthly cost. Only for organisations in certain countries: check eligibility first |
| A certificate authority's cloud signing (DigiCert, SSL.com, Certum and others) | Available more widely, bought yearly. Needs a small addition to `scripts/release/sign-windows.ps1` |

Both require proof of identity, so allow days to weeks.

To activate Azure, create a signing account and certificate profile, and an app
registration with the "Artifact Signing Certificate Profile Signer" role. Then add:

| Name | Kind |
| --- | --- |
| `WINDOWS_CODE_SIGNING` = `azure` | Variable |
| `AZURE_ARTIFACT_SIGNING_ENDPOINT` | Variable |
| `AZURE_ARTIFACT_SIGNING_ACCOUNT` | Variable |
| `AZURE_ARTIFACT_SIGNING_CERTIFICATE_PROFILE` | Variable |
| `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` | Secrets |

The next release is then signed, and fails if the installer's signature is not
valid. This path has not been run against a real account, so try it with a beta.

For another provider, add a case to the `switch` in `sign-windows.ps1`, set
`WINDOWS_CODE_SIGNING` to its name, and pass its secrets to the "Build and sign
the installer" step.

## 8. User data and saved state

| Data | Where | During an update |
| --- | --- | --- |
| Sign-in token | Windows Credential Manager (service `com.sss.app.secure_keystore`) | Not touched |
| Settings and saved state | WebView local storage in `%LOCALAPPDATA%\com.sss.app` | Not touched |
| Downloaded updates and log | `%LOCALAPPDATA%\com.sss.app\updates` | Managed by the updater, which reads and deletes only here |

Before installing, the app writes pending saved state to disk. Unsaved form
input lives only in memory, so the restart dialog tells the user to save first.

**When you change the shape of saved state.** Most slices in
`src/store/store.jsx` are saved with redux-persist, and a new version reads
what the old one saved.

- redux-persist merges only the first level: a new top-level field gets its
  default, but a new field **inside** a saved object is missing after an update.
  Read nested fields defensively (`state.filters?.year`).
- If a field is renamed or changes type, raise `version` on that slice and add a
  `migrate` function. `schoolEvent` in `store.jsx` is the example: it drops
  older saved forms.
- Never rename a persist `key`, and never migrate `auth`, `theme` or `language`
  by dropping them.
- The API must keep accepting the previous app version, because users choose
  when to restart.

## 9. Troubleshooting

**On a user's computer.** Failures are logged in
`%LOCALAPPDATA%\com.sss.app\updates\updater.log`.

| Message or symptom | Meaning and fix |
| --- | --- |
| "Automatic updates are not available in this version" | A development build, or built without the public key |
| "Check your internet connection" | The connection dropped. The app retries, then tries again at the next check |
| "The update service isn't responding" | Open the channel's `latest.json` in a browser. A 404 means nothing was published on that channel yet |
| "The downloaded file could not be verified" | The file or manifest was altered, or signed with another key. Nothing was installed. Check the signing secrets |
| "The installer couldn't start" | Usually antivirus or company policy. Install the version by hand |
| Never sees a new version | Compare Settings > version with `latest.json`. Only higher versions are offered |

**In the workflow.**

| Error | Fix |
| --- | --- |
| "Missing GitHub Actions secrets or variables" | Section 2, step 4 |
| "No updater public key" | Section 2, step 1 |
| "is not a release tag" | Use `v2.8.0` or `v2.8.0-beta.1`; delete the wrong tag |
| "Signed with a different key" | The private key secret does not belong to the public key in `tauri.conf.json` |
| "R2 request failed" | Check the token's permissions, bucket name and endpoint |
| "is not being served correctly" | The custom domain is not active, or a Cloudflare rule blocks or caches it |
| "already exists with different content" | Use "Re-run failed jobs", or tag a new version |
| "version mismatched Tauri packages" | Keep each `@tauri-apps/*` package and its Rust crate on the same minor version |

## 10. Enabling macOS and Linux

The bucket layout, manifests, channels, app code and UI already support them.
For each one:

1. Add a build job like `windows-x86_64` to `release.yml`, using
   `tauri.release.conf.json`, that uploads `release-<target>` with the file and
   its `.sig`. Add the job to `needs` of `publish`.
2. Set `enabled: true` for it in `scripts/release/lib/release.mjs`. The publish
   job then requires it for every release.
3. Add the platform to `PLATFORM_ENABLED` in `src-tauri/src/updater.rs`.
4. Users install one updater-enabled version by hand, as in section 4.

| | macOS Apple Silicon (`darwin-aarch64`) | Linux x64 (`linux-x86_64`) |
| --- | --- | --- |
| Update file | `.app.tar.gz` (bundles `app,dmg`). Rename the build output to the name in `release.mjs` | `.AppImage` |
| Needed first | Apple Developer account, Developer ID certificate, notarization. The app is currently only ad-hoc signed | Nothing external |
| Watch out for | The Keychain may ask again for the saved sign-in when the signing identity changes. Settle the identity before rollout | `.deb` installs need their own `linux-x86_64-deb` entry in the manifest and an administrator password. Without it, tell `.deb` users to update by hand |

## 11. Testing the updater locally

Debug builds never update unless both variables are set. Release builds ignore them.

```bash
SSS_UPDATER_TEST_ENDPOINT="http://127.0.0.1:8787/{{channel}}/{{target}}-{{arch}}/latest.json" SSS_UPDATER_TEST_PUBKEY="<public key>" npm run tauri dev
```

Use a throwaway key from `npx tauri signer generate`, never the real one. Sign
the test file with `npx tauri signer sign --app-version <version>`.

Unit tests (the Rust ones need a `dist` folder, so build the frontend first):

```bash
npm run test:release
```

```bash
cargo test --lib --manifest-path src-tauri/Cargo.toml
```
