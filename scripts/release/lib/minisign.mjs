/**
 * Checks Tauri updater signatures the way the installed app does, with the
 * public key that is built into the app.
 */
import { createHash, createPublicKey, verify } from "node:crypto";

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");
const TRUSTED_COMMENT = "trusted comment: ";

const unwrap = (value, what) => {
  const lines = Buffer.from(value.trim(), "base64").toString("utf8").trim().split(/\r?\n/);
  if (!lines[0]?.startsWith("untrusted comment:")) {
    throw new Error(`The ${what} is not a Tauri updater ${what}.`);
  }
  return lines;
};

export function parsePublicKey(pubkey) {
  const bytes = Buffer.from(unwrap(pubkey, "public key")[1] ?? "", "base64");
  if (bytes.length !== 42) throw new Error("The public key has the wrong length.");
  return {
    id: bytes.subarray(2, 10),
    key: createPublicKey({
      key: Buffer.concat([ED25519_SPKI_PREFIX, bytes.subarray(10)]),
      format: "der",
      type: "spki",
    }),
  };
}

/** Throws unless `signature` is valid for `data`, `pubkey` and `version`. */
export function verifyUpdate({ data, signature, pubkey, version }) {
  const { id, key } = parsePublicKey(pubkey);
  const lines = unwrap(signature, "signature");
  const packet = Buffer.from(lines[1] ?? "", "base64");
  const comment = lines[2]?.startsWith(TRUSTED_COMMENT) ? lines[2].slice(TRUSTED_COMMENT.length) : null;
  const globalSignature = Buffer.from(lines[3] ?? "", "base64");
  if (packet.length !== 74 || packet.toString("latin1", 0, 2) !== "ED" || comment === null) {
    throw new Error("The signature file is malformed.");
  }
  if (!packet.subarray(2, 10).equals(id)) {
    throw new Error("Signed with a different key than the public key in tauri.conf.json.");
  }
  const signatureBytes = packet.subarray(10);
  const digest = createHash("blake2b512").update(data).digest();
  if (!verify(null, digest, key, signatureBytes)) {
    throw new Error("The signature does not match the file.");
  }
  const signedComment = Buffer.concat([signatureBytes, Buffer.from(comment, "utf8")]);
  if (!verify(null, signedComment, key, globalSignature)) {
    throw new Error("The signed comment was altered.");
  }
  const signedVersion = comment.split("\t").find((field) => field.startsWith("version:"))?.slice(8);
  if (signedVersion !== version) {
    throw new Error(`Signed for version ${signedVersion ?? "(none)"}, expected ${version}.`);
  }
}
