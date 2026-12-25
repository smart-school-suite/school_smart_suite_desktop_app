/**
 * Publishing in two steps, so an app never sees a version it cannot install:
 *
 *   uploadRelease   puts the signed packages at their permanent addresses and
 *                   downloads them back through the public domain
 *   promoteRelease  points the channels at them; this is what makes the
 *                   release visible to installed apps
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sha256 } from "./artifacts.mjs";
import { buildManifest, channelKey, channelsFor, compareVersions, releaseKey } from "./release.mjs";

const PERMANENT = "public, max-age=31536000, immutable";
const ALWAYS_FRESH = "no-cache";
const MANIFEST_FILE = "manifest.json";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function expectPublic(url, check, { attempts = 6, delayMs = 5000 } = {}) {
  let problem;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      check(Buffer.from(await response.arrayBuffer()));
      return;
    } catch (error) {
      problem = error.cause?.message ?? error.message;
      if (attempt < attempts) await wait(delayMs);
    }
  }
  throw new Error(`${url} is not being served correctly: ${problem}`);
}

function uploadJson(bucket, key, value, options) {
  const dir = mkdtempSync(join(tmpdir(), "manifest-"));
  try {
    const file = join(dir, "manifest.json");
    writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
    bucket.upload(key, file, { contentType: "application/json", ...options });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export async function uploadRelease({ bucket, baseUrl, version, notes, date, artifacts, log = console.log, retry }) {
  for (const { target, file, path, signature, sha256: digest } of artifacts) {
    const key = releaseKey(version, target, file);
    const existing = bucket.head(key);
    if (existing && existing.sha256 !== digest) {
      throw new Error(
        `${key} already exists with different content. Published files never change: ` +
          "re-run only the failed jobs of the original run, or tag a new version.",
      );
    }
    if (existing) {
      log(`Already uploaded: ${key}`);
    } else {
      const options = { cacheControl: PERMANENT, metadata: { sha256: digest } };
      bucket.upload(`${key}.sig`, `${path}.sig`, { ...options, contentType: "text/plain" });
      bucket.upload(key, path, { ...options, contentType: "application/octet-stream" });
      log(`Uploaded: ${key}`);
    }

    const url = `${baseUrl}/${key}`;
    await expectPublic(
      url,
      (body) => {
        if (sha256(body) !== digest) throw new Error("the content differs from the built file");
      },
      retry,
    );
    log(`Verified: ${url}`);

    // Kept with the release, so a channel can be pointed back at it later.
    const manifestKey = releaseKey(version, target, MANIFEST_FILE);
    if (!bucket.head(manifestKey)) {
      const manifest = buildManifest({ version, target, url, signature, notes, date });
      uploadJson(bucket, manifestKey, manifest, { cacheControl: ALWAYS_FRESH });
    }
  }
}

export async function promoteRelease({ bucket, baseUrl, version, channel, targets, log = console.log, retry }) {
  // Everything is checked before the first channel changes.
  const manifests = targets.map((target) => {
    const manifest = JSON.parse(bucket.read(releaseKey(version, target, MANIFEST_FILE)) ?? "null");
    const url = manifest?.platforms?.[target]?.url;
    if (!url || !bucket.head(url.slice(baseUrl.length + 1))) {
      throw new Error(`v${version} is not completely uploaded for ${target}.`);
    }
    return { target, manifest };
  });

  for (const { target, manifest } of manifests) {
    for (const name of channelsFor(channel)) {
      const key = channelKey(name, target);
      const current = JSON.parse(bucket.read(key) ?? "null")?.version;
      if (current && compareVersions(current, version) >= 0) {
        log(`${name} (${target}) stays on v${current}`);
        continue;
      }
      uploadJson(bucket, key, manifest, { cacheControl: ALWAYS_FRESH });
      await expectPublic(
        `${baseUrl}/${key}`,
        (body) => {
          const served = JSON.parse(body.toString("utf8")).version;
          if (served !== version) throw new Error(`it still serves v${served}`);
        },
        retry,
      );
      log(`${name} (${target}): ${current ? `v${current}` : "nothing"} -> v${version}`);
    }
  }
}
