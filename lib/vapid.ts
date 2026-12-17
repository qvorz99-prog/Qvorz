import { generateKeyPairSync } from "crypto";
import { prisma } from "./prisma";

let cache: { pub: string; priv: string } | null = null;

// Keys for phone / computer alerts. Taken from Vercel variables when they exist, otherwise made once
// and kept in the database, so no setup is needed. Never shown in the public site or the text editor.
export async function getVapid(): Promise<{ pub: string; priv: string }> {
  if (cache) return cache;
  const ep = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, er = process.env.VAPID_PRIVATE_KEY;
  if (ep && er) return (cache = { pub: ep, priv: er });

  const read = async () => {
    const rows = await prisma.setting.findMany({ where: { key: { in: ["vapid.public", "vapid.private"] } } });
    const pub = rows.find((r) => r.key === "vapid.public")?.value;
    const priv = rows.find((r) => r.key === "vapid.private")?.value;
    return pub && priv ? { pub, priv } : null;
  };
  const found = await read();
  if (found) return (cache = found);

  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const pj = publicKey.export({ format: "jwk" });
  const vj = privateKey.export({ format: "jwk" });
  const b = (s: string) => Buffer.from(s, "base64url");
  const pub = Buffer.concat([Buffer.from([4]), b(pj.x!), b(pj.y!)]).toString("base64url");
  await prisma.setting.createMany({
    data: [{ key: "vapid.public", value: pub }, { key: "vapid.private", value: vj.d! }],
    skipDuplicates: true,
  });
  return (cache = (await read()) ?? { pub, priv: vj.d! });
}
