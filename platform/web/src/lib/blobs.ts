import "server-only";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { blobsDir, blobsMode } from "./env";

/**
 * File storage for uploads (app icons, logos) and plugin releases.
 * Netlify Blobs in production; a local folder in development and tests.
 */
export interface BlobStore {
  put(key: string, data: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<{ data: Buffer; contentType: string } | null>;
  delete(key: string): Promise<void>;
}

/** 239 A store that can also list the keys under a prefix (temporary release upload parts, cleaned up by the frequent job). */
export interface ListableBlobStore extends BlobStore {
  list(prefix: string): Promise<string[]>;
}

const STORE_NAME = "yallapp-files";

class NetlifyBlobStore implements ListableBlobStore {
  private async store() {
    const { getStore } = await import("@netlify/blobs");
    return getStore({ name: STORE_NAME, consistency: "strong" });
  }

  async put(key: string, data: Buffer, contentType: string): Promise<void> {
    const store = await this.store();
    const body = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
    await store.set(key, body, { metadata: { contentType } });
  }

  async get(key: string): Promise<{ data: Buffer; contentType: string } | null> {
    const store = await this.store();
    const result = await store.getWithMetadata(key, { type: "arrayBuffer" });
    if (!result) return null;
    const contentType = typeof result.metadata.contentType === "string" ? result.metadata.contentType : "application/octet-stream";
    return { data: Buffer.from(result.data), contentType };
  }

  async delete(key: string): Promise<void> {
    const store = await this.store();
    await store.delete(key);
  }

  async list(prefix: string): Promise<string[]> {
    const store = await this.store();
    const { blobs } = await store.list({ prefix });
    return blobs.map((blob) => blob.key);
  }
}

class FileBlobStore implements ListableBlobStore {
  constructor(private readonly root: string) {}

  private file(key: string): string {
    if (!/^[a-z0-9][a-z0-9/_.-]*$/i.test(key) || key.includes("..")) throw new Error("Invalid blob key");
    return path.join(this.root, key);
  }

  async put(key: string, data: Buffer, contentType: string): Promise<void> {
    const file = this.file(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    await writeFile(`${file}.meta.json`, JSON.stringify({ contentType }));
  }

  async get(key: string): Promise<{ data: Buffer; contentType: string } | null> {
    const file = this.file(key);
    try {
      const [data, meta] = await Promise.all([readFile(file), readFile(`${file}.meta.json`, "utf8")]);
      return { data, contentType: (JSON.parse(meta) as { contentType: string }).contentType };
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    const file = this.file(key);
    await rm(file, { force: true });
    await rm(`${file}.meta.json`, { force: true });
  }

  async list(prefix: string): Promise<string[]> {
    const slash = prefix.lastIndexOf("/");
    const dir = slash < 0 ? "" : prefix.slice(0, slash + 1);
    const base = path.join(this.root, dir);
    let names: string[];
    try {
      const entries = await readdir(base, { recursive: true, withFileTypes: true });
      names = entries.filter((entry) => entry.isFile()).map((entry) => path.relative(base, path.join(entry.parentPath, entry.name)));
    } catch {
      return [];
    }
    return names
      .map((name) => dir + name.split(path.sep).join("/"))
      .filter((key) => key.startsWith(prefix) && !key.endsWith(".meta.json"))
      .filter((key) => /^[a-z0-9][a-z0-9/_.-]*$/i.test(key));
  }
}

let instance: ListableBlobStore | null = null;

export function getBlobStore(): ListableBlobStore {
  instance ??= blobsMode() === "netlify" ? new NetlifyBlobStore() : new FileBlobStore(path.resolve(blobsDir()));
  return instance;
}
