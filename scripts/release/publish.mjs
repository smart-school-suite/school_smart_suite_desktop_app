#!/usr/bin/env node
/**
 * Publishes a built release to Cloudflare R2.
 *
 *   node scripts/release/publish.mjs upload  <tag> <artifacts dir> <notes file>
 *   node scripts/release/publish.mjs promote <tag>
 *
 * `promote` is what makes the release visible to installed apps.
 */
import { readFileSync } from "node:fs";
import { loadArtifacts } from "./lib/artifacts.mjs";
import { promoteRelease, uploadRelease } from "./lib/publish.mjs";
import { createBucket } from "./lib/r2.mjs";
import { enabledTargets, parseTag, publicBaseUrl, readTauriConfig } from "./lib/release.mjs";

const [step, tag, dir, notesFile] = process.argv.slice(2);

try {
  const { version, channel } = parseTag(tag);
  const config = readTauriConfig();
  const common = { bucket: createBucket(), baseUrl: publicBaseUrl(config), version };
  if (step === "upload") {
    await uploadRelease({
      ...common,
      artifacts: loadArtifacts({ dir, version, pubkey: config.plugins.updater.pubkey }),
      notes: readFileSync(notesFile, "utf8").trim(),
      date: new Date().toISOString(),
    });
  } else if (step === "promote") {
    await promoteRelease({ ...common, channel, targets: enabledTargets() });
  } else {
    throw new Error(`Unknown step "${step}". Use upload or promote.`);
  }
} catch (error) {
  console.error(process.env.CI ? `::error::${error.message}` : error.message);
  process.exit(1);
}
