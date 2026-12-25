#!/usr/bin/env node
/**
 * Creates the permanent updater signing key, once, on a trusted computer.
 * The private key is written outside the repository; only the public key is
 * put into src-tauri/tauri.conf.json.
 *
 *   npm run release:keygen
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { parsePublicKey } from "./lib/minisign.mjs";
import { readTauriConfig, ROOT, TAURI_CONFIG } from "./lib/release.mjs";

const stop = (message) => {
  console.error(message);
  process.exit(1);
};

if (readTauriConfig().plugins.updater.pubkey) {
  stop(
    "tauri.conf.json already has a public key. Installed apps only accept updates signed with it.\n" +
      'To replace it on purpose, read "Rotating the key" in docs/DESKTOP_UPDATES.md.',
  );
}

const dir = join(homedir(), ".smart-school-suite");
const keyFile = join(dir, "desktop-updater.key");
if (existsSync(keyFile)) stop(`${keyFile} already exists and will not be overwritten.`);
mkdirSync(dir, { recursive: true, mode: 0o700 });

console.log("Choose a strong password for the private key and save it in your password manager.\n");
const cli = join(ROOT, "node_modules/@tauri-apps/cli/tauri.js");
// The CLI prints key material hints; the key itself only goes to the file.
const result = spawnSync(process.execPath, [cli, "signer", "generate", "--write-keys", keyFile], {
  cwd: ROOT,
  stdio: "inherit",
});
if (result.status !== 0 || !existsSync(`${keyFile}.pub`)) stop("The key was not created.");

const pubkey = readFileSync(`${keyFile}.pub`, "utf8").trim();
parsePublicKey(pubkey);
const config = readFileSync(TAURI_CONFIG, "utf8");
writeFileSync(TAURI_CONFIG, config.replace(/("pubkey"\s*:\s*")(")/, (_, start, end) => start + pubkey + end));

console.log(`
Private key: ${keyFile}
Public key:  written to src-tauri/tauri.conf.json (commit this change)

Next:
1. Back up the private key file and its password in two safe places.
   If either is lost, installed apps can never be updated again.
2. Add these GitHub Actions secrets to the repository:
     TAURI_SIGNING_PRIVATE_KEY            the content of the private key file
     TAURI_SIGNING_PRIVATE_KEY_PASSWORD   the password
`);
