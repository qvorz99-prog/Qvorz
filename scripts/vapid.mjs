// Makes the two keys needed for phone / computer alerts. Run:  node scripts/vapid.mjs
// Put the PUBLIC one and the PRIVATE one into Vercel as shown. Never share the private key.
import { generateKeyPairSync } from "node:crypto";
const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const pub = publicKey.export({ format: "jwk" });
const priv = privateKey.export({ format: "jwk" });
const b = (s) => Buffer.from(s, "base64url");
const point = Buffer.concat([Buffer.from([4]), b(pub.x), b(pub.y)]).toString("base64url");
console.log("NEXT_PUBLIC_VAPID_PUBLIC_KEY=" + point);
console.log("VAPID_PRIVATE_KEY=" + priv.d);
