/** The few bucket operations a release needs, through the AWS CLI. */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export function requireEnv(...names) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) throw new Error(`Not set: ${missing.join(", ")}`);
  return names.map((name) => process.env[name]);
}

export function createBucket() {
  const [bucket, endpoint] = requireEnv(
    "R2_RELEASES_BUCKET",
    "R2_RELEASES_ENDPOINT",
    "AWS_ACCESS_KEY_ID",
    "AWS_SECRET_ACCESS_KEY",
  );
  const env = {
    ...process.env,
    AWS_DEFAULT_REGION: "auto",
    AWS_EC2_METADATA_DISABLED: "true",
    // R2 does not support the CLI's newer default checksums.
    AWS_REQUEST_CHECKSUM_CALCULATION: "when_required",
    AWS_RESPONSE_CHECKSUM_VALIDATION: "when_required",
  };
  const s3api = (operation, key, ...args) =>
    execFileSync(
      "aws",
      ["s3api", operation, "--endpoint-url", endpoint, "--bucket", bucket, "--key", key, ...args],
      { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
    );
  // Only a real "not there" counts as missing; a refused request must stop the release.
  const orNull = (action) => {
    try {
      return action();
    } catch (error) {
      if (/\((404|NoSuchKey|NotFound)\)/.test(String(error.stderr))) return null;
      throw new Error(`R2 request failed: ${String(error.stderr || error.message).trim()}`);
    }
  };

  return {
    /** The object's metadata, or null when it does not exist. */
    head: (key) => orNull(() => JSON.parse(s3api("head-object", key)).Metadata ?? {}),
    read: (key) => {
      const dir = mkdtempSync(join(tmpdir(), "r2-"));
      try {
        const file = join(dir, "object");
        return orNull(() => {
          s3api("get-object", key, file);
          return readFileSync(file, "utf8");
        });
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    upload: (key, path, { contentType, cacheControl, metadata = {} }) => {
      s3api(
        "put-object",
        key,
        "--body",
        path,
        "--content-type",
        contentType,
        "--cache-control",
        cacheControl,
        "--metadata",
        JSON.stringify(metadata),
      );
    },
  };
}
