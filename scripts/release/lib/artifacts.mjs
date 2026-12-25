/** Finds and verifies the built files of a release before anything is public. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { verifyUpdate } from "./minisign.mjs";
import { enabledTargets, PLATFORMS } from "./release.mjs";

export const sha256 = (data) => createHash("sha256").update(data).digest("hex");

/** Smallest plausible package; a broken bundle is far smaller. */
const MIN_BYTES = 1_000_000;

/**
 * Reads `<dir>/<target>/<file>` and its `.sig` for each target. Throws when a
 * file is missing or its signature would be refused by the app.
 */
export function loadArtifacts({ dir, version, pubkey, targets = enabledTargets(), minBytes = MIN_BYTES }) {
  return targets.map((target) => {
    const file = PLATFORMS[target].artifact(version);
    const path = join(dir, target, file);
    for (const required of [path, `${path}.sig`]) {
      if (!existsSync(required)) throw new Error(`Missing release file: ${required}`);
    }
    const data = readFileSync(path);
    if (data.length < minBytes) throw new Error(`${file} is only ${data.length} bytes.`);
    const signature = readFileSync(`${path}.sig`, "utf8").trim();
    verifyUpdate({ data, signature, pubkey, version });
    return { target, file, path, signature, sha256: sha256(data) };
  });
}
