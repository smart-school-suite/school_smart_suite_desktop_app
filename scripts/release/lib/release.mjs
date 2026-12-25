/**
 * The facts every release step shares: channels, platforms, file names and
 * where things live in the bucket. See docs/DESKTOP_UPDATES.md.
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export const TAURI_CONFIG = resolve(ROOT, "src-tauri/tauri.conf.json");

const ROOT_KEY = "desktop";
const TAG = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.(0|[1-9]\d*))?$/;

/**
 * Update targets, named `{os}-{arch}` as the Tauri updater names them.
 * `enabled` ones are built, signed and published on every version tag.
 * To switch another one on, follow "Enabling macOS and Linux" in the docs.
 */
export const PLATFORMS = {
  "windows-x86_64": {
    enabled: true,
    artifact: (version) => `sss_${version}_x64-setup.exe`,
  },
  "darwin-aarch64": {
    enabled: false,
    artifact: (version) => `sss_${version}_aarch64.app.tar.gz`,
  },
  "linux-x86_64": {
    enabled: false,
    artifact: (version) => `sss_${version}_amd64.AppImage`,
  },
};

export const enabledTargets = () =>
  Object.keys(PLATFORMS).filter((target) => PLATFORMS[target].enabled);

/** `v2.8.0` is stable, `v2.8.0-beta.1` is beta. Anything else is refused. */
export function parseTag(tag) {
  const match = TAG.exec(tag ?? "");
  if (!match) {
    throw new Error(`"${tag}" is not a release tag. Use v2.8.0 (stable) or v2.8.0-beta.1 (beta).`);
  }
  return { tag, version: tag.slice(1), channel: match[4] === undefined ? "stable" : "beta" };
}

/** Negative when a < b, 0 when equal, positive when a > b. */
export function compareVersions(a, b) {
  const parts = (version) => {
    const [, major, minor, patch, beta] = TAG.exec(`v${version}`) ?? [];
    if (major === undefined) throw new Error(`Cannot compare version "${version}".`);
    // A final release comes after all of its betas.
    return [major, minor, patch, beta ?? Infinity].map(Number);
  };
  const [left, right] = [parts(a), parts(b)];
  const index = left.findIndex((value, i) => value !== right[i]);
  return index === -1 ? 0 : left[index] < right[index] ? -1 : 1;
}

/**
 * Channels a release is offered on. Beta users also get stable releases, so
 * they move on to the final version; stable users never get a beta.
 */
export const channelsFor = (channel) => (channel === "stable" ? ["stable", "beta"] : ["beta"]);

export const releaseKey = (version, target, file) =>
  `${ROOT_KEY}/releases/v${version}/${target}/${file}`;

export const channelKey = (channel, target) =>
  `${ROOT_KEY}/channels/${channel}/${target}/latest.json`;

export const readTauriConfig = () => JSON.parse(readFileSync(TAURI_CONFIG, "utf8"));

/**
 * The public address of the bucket, taken from the endpoint built into the
 * app, so releases can only be published where the app looks for them.
 */
export function publicBaseUrl(config = readTauriConfig()) {
  const endpoint = config.plugins?.updater?.endpoints?.[0] ?? "";
  const expected = `/${channelKey("{{channel}}", "{{target}}-{{arch}}")}`;
  if (!endpoint.startsWith("https://") || !endpoint.endsWith(expected)) {
    throw new Error(`plugins.updater.endpoints[0] must be https://<domain>${expected}`);
  }
  return endpoint.slice(0, -expected.length);
}

/** The static manifest the updater reads. One file per platform and channel. */
export function buildManifest({ version, target, url, signature, notes, date }) {
  return {
    version,
    notes,
    pub_date: date,
    platforms: { [target]: { url, signature } },
  };
}
