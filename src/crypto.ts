import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import nacl from "tweetnacl";

export function sha256(value: Buffer | string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left.localeCompare(right));
    return `{${entries
      .map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

async function signingSeed(dataDir: string): Promise<Uint8Array> {
  const configured = process.env.KLAIM_SIGNING_SEED;
  if (configured) {
    if (!/^[0-9a-f]{64}$/i.test(configured)) {
      throw new Error("KLAIM_SIGNING_SEED must be 32 bytes of hex");
    }
    return Uint8Array.from(Buffer.from(configured, "hex"));
  }

  await mkdir(dataDir, { recursive: true });
  const seedPath = path.join(dataDir, "signing-seed.hex");
  try {
    const stored = (await readFile(seedPath, "utf8")).trim();
    return Uint8Array.from(Buffer.from(stored, "hex"));
  } catch {
    const generated = randomBytes(32);
    await writeFile(seedPath, generated.toString("hex"), { mode: 0o600 });
    return Uint8Array.from(generated);
  }
}

export async function signPayload(
  payload: unknown,
  dataDir: string,
): Promise<{ publicKey: string; value: string }> {
  const keypair = nacl.sign.keyPair.fromSeed(await signingSeed(dataDir));
  const message = Buffer.from(canonicalJson(payload));
  const signature = nacl.sign.detached(message, keypair.secretKey);
  return {
    publicKey: Buffer.from(keypair.publicKey).toString("hex"),
    value: Buffer.from(signature).toString("hex"),
  };
}
