#!/usr/bin/env node
/**
 * Checks that every enabled platform was built and correctly signed.
 *
 *   node scripts/release/verify-artifacts.mjs <version> <artifacts dir> [target…]
 */
import { loadArtifacts } from "./lib/artifacts.mjs";
import { enabledTargets, readTauriConfig } from "./lib/release.mjs";

const [version, dir, ...only] = process.argv.slice(2);
const pubkey = readTauriConfig().plugins.updater.pubkey;
const targets = only.length > 0 ? only : enabledTargets();
for (const { target, file, sha256 } of loadArtifacts({ dir, version, pubkey, targets })) {
  console.log(`${target}: ${file} is correctly signed (sha256 ${sha256})`);
}
