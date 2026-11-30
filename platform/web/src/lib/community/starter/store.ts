import { eq } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import { communityStarterItems } from "../../db/community-b2-schema";

/** Starter content: which record each item became (see importer.ts). */
export interface StarterRecord {
  tenant: string;
  itemKey: string;
  kind: string;
  targetId: string;
  hash: string;
  importedAt: Date;
}

export interface StarterStore {
  listStarter(tenant: string): Promise<StarterRecord[]>;
  /** Insert or replace by (tenant, key). */
  saveStarter(record: StarterRecord): Promise<void>;
}

export class MemoryStarterStore implements StarterStore {
  private readonly rows = new Map<string, StarterRecord>();
  async listStarter(tenant: string) {
    return [...this.rows.values()].filter((r) => r.tenant === tenant).map((r) => ({ ...r }));
  }
  async saveStarter(record: StarterRecord) {
    this.rows.set(`${record.tenant}\n${record.itemKey}`, { ...record });
  }
}

type Db = MySql2Database<Record<string, never>>;

export class MysqlStarterStore implements StarterStore {
  private readonly db: Db;
  constructor(db: unknown) {
    this.db = db as Db;
  }
  async listStarter(tenant: string) {
    return (await this.db.select().from(communityStarterItems).where(eq(communityStarterItems.tenant, tenant))) as StarterRecord[];
  }
  async saveStarter(record: StarterRecord) {
    const { kind, targetId, hash, importedAt } = record;
    await this.db.insert(communityStarterItems).values(record).onDuplicateKeyUpdate({ set: { kind, targetId, hash, importedAt } });
  }
}

