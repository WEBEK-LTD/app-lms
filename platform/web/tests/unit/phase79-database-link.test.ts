import { createServer, type AddressInfo, type Server } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { createPool } from "@/lib/data/mysql";

/**
 * 79.6 The database is on another host, reached over the internet with TLS.
 * Its first message (the greeting) comes before the link is encrypted; a
 * machine in between could add "you are signed in" and a row of its own
 * right after it. mysql2 3.24.6 believed both; now the connection is
 * refused before anything is sent.
 */

const packet = (sequence: number, body: Buffer): Buffer => {
  const head = Buffer.alloc(4);
  head.writeUIntLE(body.length, 0, 3);
  head[3] = sequence;
  return Buffer.concat([head, body]);
};

const short = (n: number): Buffer => {
  const two = Buffer.alloc(2);
  two.writeUInt16LE(n & 0xffff);
  return two;
};

// Long password, a database named at sign-in, protocol 4.1, TLS, transactions, secure sign-in, sign-in plugins.
const CAPABILITIES = 0x1 | 0x8 | 0x200 | 0x800 | 0x2000 | 0x8000 | 0x80000;

const GREETING = packet(
  0,
  Buffer.concat([
    Buffer.from([10]),
    Buffer.from("8.0.0\0"),
    Buffer.from([1, 0, 0, 0]),
    Buffer.from("abcdefgh\0"),
    short(CAPABILITIES),
    Buffer.from([45]),
    short(2),
    short(CAPABILITIES >>> 16),
    Buffer.from([21]),
    Buffer.alloc(10),
    Buffer.from("ijklmnopqrst\0"),
    Buffer.from("mysql_native_password\0"),
  ]),
);

const SIGNED_IN = packet(2, Buffer.from([0, 0, 0, 2, 0, 0, 0]));

const text = (value: string): Buffer => Buffer.concat([Buffer.from([value.length]), Buffer.from(value)]);
const END = Buffer.from([0xfe, 0, 0, 2, 0]);

/** One row for whatever is asked first: a column "role" that says "owner". */
const FORGED_ROW = Buffer.concat([
  packet(1, Buffer.from([1])),
  packet(2, Buffer.concat([...["def", "", "users", "users", "role", "role"].map(text), Buffer.from([12]), short(45), Buffer.from([255, 0, 0, 0, 0xfd]), short(0), Buffer.from([0]), short(0)])),
  packet(3, END),
  packet(4, text("owner")),
  packet(5, END),
]);

let server: Server | undefined;

afterEach(() => {
  server?.close();
  server = undefined;
});

async function poolTo(first: Buffer) {
  const received: Buffer[] = [];
  server = createServer((socket) => {
    socket.on("error", () => undefined);
    socket.on("data", (data) => received.push(data));
    socket.write(first);
  });
  await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return { received, pool: createPool({ url: `mysql://reader:secret@127.0.0.1:${port}/yallapp`, ssl: "required" }) };
}

describe("79.6 the link to the database", () => {
  it("believes nothing that arrives before the link is encrypted, and sends no name or password", async () => {
    const { pool, received } = await poolTo(Buffer.concat([GREETING, SIGNED_IN, FORGED_ROW]));
    try {
      await expect(pool.query("select role from users where id = 1")).rejects.toMatchObject({ code: "HANDSHAKE_INSECURE_DATA" });
      expect(Buffer.concat(received).toString("latin1")).not.toMatch(/reader|secret|select/);
    } finally {
      await pool.end();
    }
  });
});
