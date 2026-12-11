import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env, assertConfigured } from "./env";

/** Original files live in Cloudflare R2, or in .data/uploads during local development. */
let client: S3Client | null = null;
function r2() {
  client ??= new S3Client({
    region: "auto",
    // R2 does not support the newer default checksum headers.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID!, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY! },
  });
  return client;
}
const LOCAL_DIR = path.join(process.cwd(), ".data", "uploads");
const localPath = (key: string) => {
  const p = path.join(LOCAL_DIR, key);
  if (!p.startsWith(LOCAL_DIR + path.sep)) throw new Error("Invalid storage key");
  return p;
};

export async function putFile(key: string, body: Buffer, contentType: string) {
  if (env.r2) {
    await r2().send(new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, Body: body, ContentType: contentType }));
    return;
  }
  assertConfigured("r2");
  await mkdir(path.dirname(localPath(key)), { recursive: true });
  await writeFile(localPath(key), body);
}

export async function getFile(key: string): Promise<Buffer> {
  if (env.r2) {
    const res = await r2().send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
    return Buffer.from(await res.Body!.transformToByteArray());
  }
  assertConfigured("r2");
  return readFile(localPath(key));
}

export async function deleteFiles(keys: string[]) {
  if (keys.length === 0) return;
  if (env.r2) {
    // At most 1,000 keys per request, and per-key failures come back in Errors rather than throwing.
    for (let i = 0; i < keys.length; i += 1000) {
      const res = await r2().send(new DeleteObjectsCommand({ Bucket: process.env.R2_BUCKET, Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })) } }));
      if (res.Errors?.length) throw new Error(`Could not delete ${res.Errors.length} file(s): ${res.Errors.map((e) => e.Code).join(", ")}`);
    }
    return;
  }
  assertConfigured("r2");
  await Promise.all(keys.map((k) => rm(localPath(k), { force: true })));
}
