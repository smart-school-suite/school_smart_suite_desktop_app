import assert from "node:assert/strict";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { loadArtifacts } from "./lib/artifacts.mjs";
import { verifyUpdate } from "./lib/minisign.mjs";
import { promoteRelease, uploadRelease } from "./lib/publish.mjs";
import { channelKey, channelsFor, compareVersions, parseTag, publicBaseUrl, releaseKey } from "./lib/release.mjs";

const TARGET = "windows-x86_64";
const quiet = { log: () => {}, retry: { attempts: 1 } };

/** A throwaway key in the format `tauri signer generate` writes. */
function makeKey() {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const raw = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  const id = createHash("sha256").update(raw).digest().subarray(0, 8);
  const wrap = (text) => Buffer.from(text).toString("base64");
  const packet = Buffer.concat([Buffer.from("Ed"), id, raw]).toString("base64");
  return {
    pubkey: wrap(`untrusted comment: minisign public key\n${packet}\n`),
    sign(data, version) {
      const signature = sign(null, createHash("blake2b512").update(data).digest(), privateKey);
      const comment = `timestamp:1\tfile:x${version ? `\tversion:${version}` : ""}`;
      const global = sign(null, Buffer.concat([signature, Buffer.from(comment)]), privateKey);
      const body = Buffer.concat([Buffer.from("ED"), id, signature]).toString("base64");
      return wrap(`untrusted comment: x\n${body}\ntrusted comment: ${comment}\n${global.toString("base64")}\n`);
    },
  };
}

const key = makeKey();
let dir;
let server;
let baseUrl;
let objects;
let uploads;

const bucket = {
  head: (name) => objects.get(name)?.metadata ?? null,
  read: (name) => objects.get(name)?.body.toString("utf8") ?? null,
  upload: (name, path, { metadata = {} }) => {
    uploads.push(name);
    objects.set(name, { body: readFileSync(path), metadata });
  },
};

before(async () => {
  dir = mkdtempSync(join(tmpdir(), "release-test-"));
  server = createServer((request, response) => {
    const object = objects.get(request.url.slice(1));
    response.writeHead(object ? 200 : 404).end(object?.body);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  objects = new Map();
  uploads = [];
});

function build(version, content = `installer ${version}`) {
  const target = join(dir, TARGET);
  mkdirSync(target, { recursive: true });
  const path = join(target, `sss_${version}_x64-setup.exe`);
  writeFileSync(path, content);
  writeFileSync(`${path}.sig`, key.sign(Buffer.from(content), version));
  return loadArtifacts({ dir, version, pubkey: key.pubkey, minBytes: 1 });
}

const upload = (version, artifacts = build(version)) =>
  uploadRelease({ bucket, baseUrl, version, notes: "Notes", date: "2026-01-01T00:00:00Z", artifacts, ...quiet });
const promote = (version) =>
  promoteRelease({ bucket, baseUrl, ...parseTag(`v${version}`), targets: [TARGET], ...quiet });
const offered = (channel) => JSON.parse(bucket.read(channelKey(channel, TARGET)) ?? "null")?.version ?? null;

test("tags decide the channel, and unclear tags are refused", () => {
  assert.equal(parseTag("v2.8.0").channel, "stable");
  assert.deepEqual(parseTag("v2.8.0-beta.3"), { tag: "v2.8.0-beta.3", version: "2.8.0-beta.3", channel: "beta" });
  for (const tag of ["2.8.0", "v2.8", "v2.8.0-rc.1", "v2.8.0-beta", "v02.8.0", "v2.8.0;ls", "", undefined]) {
    assert.throws(() => parseTag(tag), /not a release tag/);
  }
});

test("versions are ordered like the updater orders them", () => {
  const ordered = ["2.7.0", "2.8.0-beta.2", "2.8.0-beta.10", "2.8.0", "2.10.0"];
  assert.deepEqual([...ordered].reverse().sort(compareVersions), ordered);
  assert.equal(compareVersions("2.8.0", "2.8.0"), 0);
});

test("beta releases are never offered to stable users", () => {
  assert.deepEqual(channelsFor("beta"), ["beta"]);
  assert.deepEqual(channelsFor("stable"), ["stable", "beta"]);
});

test("the app looks for updates where releases are published", () => {
  assert.match(publicBaseUrl(), /^https:\/\/[a-z.]+$/);
  assert.throws(() => publicBaseUrl({ plugins: { updater: { endpoints: ["https://x.example/latest.json"] } } }));
});

test("signatures must match the file, the key and the version", () => {
  const data = Buffer.from("installer");
  const signature = key.sign(data, "2.8.0");
  const valid = { data, signature, pubkey: key.pubkey, version: "2.8.0" };
  verifyUpdate(valid);
  assert.throws(() => verifyUpdate({ ...valid, data: Buffer.from("changed") }), /does not match/);
  assert.throws(() => verifyUpdate({ ...valid, pubkey: makeKey().pubkey }), /different key/);
  assert.throws(() => verifyUpdate({ ...valid, version: "2.9.0" }), /Signed for version 2\.8\.0/);
  assert.throws(() => verifyUpdate({ ...valid, signature: key.sign(data) }), /\(none\)/);
});

test("a missing file or signature stops the release", () => {
  build("1.0.0");
  const load = () => loadArtifacts({ dir, version: "1.0.0", pubkey: key.pubkey, minBytes: 1 });
  rmSync(join(dir, TARGET, "sss_1.0.0_x64-setup.exe.sig"));
  assert.throws(load, /Missing release file/);
});

test("a stable release reaches both channels, after its installer", async () => {
  await upload("2.8.0");
  assert.equal(offered("stable"), null, "uploading alone must not offer the release");
  await promote("2.8.0");
  assert.equal(offered("stable"), "2.8.0");
  assert.equal(offered("beta"), "2.8.0");
  const installer = releaseKey("2.8.0", TARGET, "sss_2.8.0_x64-setup.exe");
  assert.ok(uploads.indexOf(installer) < uploads.indexOf(channelKey("stable", TARGET)));
  const manifest = JSON.parse(bucket.read(channelKey("stable", TARGET)));
  assert.equal(manifest.platforms[TARGET].url, `${baseUrl}/${installer}`);
});

test("a beta release leaves the stable channel alone", async () => {
  await upload("2.8.0");
  await promote("2.8.0");
  await upload("2.9.0-beta.1");
  await promote("2.9.0-beta.1");
  assert.equal(offered("stable"), "2.8.0");
  assert.equal(offered("beta"), "2.9.0-beta.1");
});

test("channels never move backwards", async () => {
  await upload("2.9.0");
  await promote("2.9.0");
  await upload("2.8.1");
  await promote("2.8.1");
  assert.equal(offered("stable"), "2.9.0");
});

test("an incomplete upload is never offered", async () => {
  await assert.rejects(promote("2.8.0"), /not completely uploaded/);
  await upload("2.8.0");
  objects.delete(releaseKey("2.8.0", TARGET, "sss_2.8.0_x64-setup.exe"));
  await assert.rejects(promote("2.8.0"), /not completely uploaded/);
  assert.equal(offered("stable"), null);
});

test("re-running a release is safe, replacing a published file is not", async () => {
  await upload("2.8.0");
  await upload("2.8.0");
  assert.equal(uploads.filter((name) => name.endsWith(".exe")).length, 1);
  await assert.rejects(upload("2.8.0", build("2.8.0", "another build")), /already exists with different content/);
});

test("an installer the public domain does not serve stops the release", async () => {
  const unreachable = uploadRelease({
    bucket,
    baseUrl: `${baseUrl}/wrong`,
    version: "2.8.0",
    artifacts: build("2.8.0"),
    ...quiet,
  });
  await assert.rejects(unreachable, /not being served correctly: HTTP 404/);
});
