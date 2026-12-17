# Admin security setup (Vercel)

Vercel > Project > Settings > Environment Variables. Add or change, then Redeploy.

| Name | Value |
|---|---|
| ADMIN_PATH | long secret, e.g. qvorz-control-9x7k2 (letters, numbers, - _ ; 8+ chars) |
| ADMIN_USER | your username |
| ADMIN_PASS_HASH | bcrypt hash of your password (below) |
| SESSION_SECRET | 32+ random characters |

Admin address: https://your-domain/<ADMIN_PATH>   (/admin is 404)

## Make the password hash (Termux)
    pkg install nodejs -y
    cd ~/qvorz && npm i bcryptjs && node scripts/hash-password.mjs "your long password"
Paste the output ($2a$12$...) as ADMIN_PASS_HASH in Vercel. Then delete ADMIN_PASS.
In a local .env file put the hash inside single quotes and escape each $ as \$.

## Login lockout
5 wrong tries (same IP + username) or 20 from one IP: locked 15 minutes. Session lasts 8 hours; Log out deletes it.

## Tables
The build now runs `prisma db push` itself (adds RateLimit and AdminSession tables). Nothing to run by hand.

## Alerts (new order, message, receipt)
Works at once inside the admin (bell icon, sound, list). For alerts on the phone even when the admin is closed:
1. `node scripts/vapid.mjs`  (prints two lines)
2. Put both lines in Vercel > Environment Variables, redeploy.
3. Open the admin on the phone / computer > bell > Turn on alerts > Allow.
iPhone: first Share > Add to Home Screen, then open the admin from that icon.

## Reset test data
Admin menu > Reset test data. Type RESET. Orders, messages, alerts and receipts are deleted and order numbers restart at #1001.

## Ads
Admin > Site text > Ads & tracking: paste the Meta (Instagram/Facebook) Pixel ID, TikTok Pixel ID, GA4 ID and Google Ads ID. Events sent: ViewContent, AddToCart, InitiateCheckout, Purchase.

## Courier
Admin > Orders > Print slips (A5 slip with address, phone and the cash to collect) and Download CSV for courier (bulk upload).
