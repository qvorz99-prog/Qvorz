// Usage: node scripts/hash-password.mjs "your password"
import bcrypt from "bcryptjs";
const p = process.argv[2];
if (!p || p.length < 10) { console.error("Give a password of at least 10 characters."); process.exit(1); }
console.log(bcrypt.hashSync(p, 12));
