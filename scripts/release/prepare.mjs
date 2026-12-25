#!/usr/bin/env node
/**
 * First release step: reads the tag and refuses to start a release that could
 * not be finished, before any build time is spent.
 *
 *   node scripts/release/prepare.mjs v2.8.0
 */
import { appendFileSync } from "node:fs";
import { parsePublicKey } from "./lib/minisign.mjs";
import { parseTag, publicBaseUrl, readTauriConfig } from "./lib/release.mjs";

const problems = [];
const attempt = (action) => {
  try {
    return action();
  } catch (error) {
    problems.push(error.message);
    return null;
  }
};

const release = attempt(() => parseTag(process.argv[2]));
const config = readTauriConfig();
if (config.identifier !== "com.sss.app") {
  problems.push("The app identifier changed: users would lose their sign-in and settings.");
}
if (config.bundle?.publisher) {
  problems.push("bundle.publisher changes the Windows registry keys of existing installations. Remove it.");
}
const baseUrl = attempt(() => publicBaseUrl(config));

const pubkey = config.plugins?.updater?.pubkey?.trim();
if (!pubkey) {
  problems.push("No updater public key in src-tauri/tauri.conf.json. Run: npm run release:keygen");
} else {
  attempt(() => parsePublicKey(pubkey));
}

// The workflow passes which settings exist, never their values.
const missing = Object.entries(process.env)
  .filter(([name, value]) => name.startsWith("HAS_") && value !== "true")
  .map(([name]) => name.slice(4));
if (missing.length > 0) {
  problems.push(`Missing GitHub Actions secrets or variables: ${missing.sort().join(", ")}`);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(process.env.CI ? `::error::${problem}` : `- ${problem}`);
  console.error("Setup steps: docs/DESKTOP_UPDATES.md");
  process.exit(1);
}

console.log(`v${release.version} -> ${release.channel} channel, served from ${baseUrl}`);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `version=${release.version}\nchannel=${release.channel}\n`);
}
