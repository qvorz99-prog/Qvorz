# QVORZ: hair oil store (Next.js 14 + Tailwind + Postgres)

## Vercel par lagane ke steps

1. Code ko GitHub par push karein, Vercel mein "Add New > Project" se import karein.
2. **Database:** Vercel project > Storage > Create > **Neon (Postgres)**. Yeh `DATABASE_URL` aur `DATABASE_URL_UNPOOLED` khud environment variables mein daal deta hai.
3. **Photos:** Storage > Create > **Blob**. Yeh `BLOB_READ_WRITE_TOKEN` khud daal deta hai.
4. Settings > Environment Variables mein yeh khud add karein:

| Name | Value |
|---|---|
| `ADMIN_USER` | admin ka username (aap rakhein) |
| `ADMIN_PASS` | admin ka password (aap rakhein) |
| `SESSION_SECRET` | koi bhi lambi random string |
| `NEXT_PUBLIC_SITE_URL` | `https://aapka-domain.com` (slash ke bina, SEO ke liye zaroori) |
| `NEXT_PUBLIC_CURRENCY` | `PKR` |
| `NEXT_PUBLIC_DELIVERY_CHARGE` | `200` |

5. **Tables banana (sirf ek baar):** apne computer par:
   - Vercel se `DATABASE_URL` aur `DATABASE_URL_UNPOOLED` copy karke local `.env` file mein rakhein (`.env.example` dekhein)
   - `npm install`
   - `npx prisma db push`
6. Vercel par Deploy / Redeploy karein. `NEXT_PUBLIC_` wali values build ke waqt bakti hain, isliye unko badalne ke baad dobara deploy karna parta hai.
7. `/admin/login` par jakar login karein, products add karein, "Site text" mein text badlein.

Local par chalane ke liye: `.env` bharein, `npm install`, `npx prisma db push`, `npm run dev`.

## Payment (manual)

- **Cash on Delivery:** bina kisi setting ke chalta hai.
- **JazzCash / Easypaisa:** automatic gateway nahi hai. Admin > **Site text** > Payments mein number aur account ka naam daalein. Jis wallet ka number khali ho woh checkout par nazar nahi aata.
- Customer number par paise bhejta hai, receipt ka screenshot upload karta hai (Vercel Blob mein save hota hai) aur order banta hai.
- Admin > Orders > order kholein: receipt dekhein, apni app mein amount check karein, phir **Approve payment**. Approve par order Confirmed ho jata hai. Galat receipt par **Reject**: customer ko order page par dobara upload ka option milta hai.
- Receipt ke URL public hain lekin andaze se nahi mil sakte. Phir bhi in links ko aage share na karein.

## WhatsApp button

Site text > Contact mein WhatsApp number digits mein likhein, country code ke saath (jaise `923001234567`). Khali ho to button nazar nahi aata.

## Delivery aur tracking

- Delivery ka andaza (default "3 to 5 working days") Site text > Delivery se badalta hai.
- Order dispatch karte waqt admin order page par **Courier** aur **Tracking ID** daal kar status **Shipped** karein, phir **Send update on WhatsApp** dabayein.
- Customer `/track` par order number aur phone daal kar apna order dekh sakta hai. Order page par status, courier aur tracking ID nazar aati hai.
- Poori guide `PAYMENTS_AND_DELIVERY_GUIDE.md` mein hai.

## SEO / AEO / GEO

- Har page ka title, description, canonical, Open Graph.
- Structured data (JSON-LD): OnlineStore, WebSite, ItemList, Product (price, stock, Rs 200 shipping), FAQPage, Article, BreadcrumbList.
- `/sitemap.xml`, `/robots.txt` (AI crawlers jaise GPTBot, ClaudeBot, PerplexityBot ko izazat di hui hai), `/llms.txt`.
- `/guides`: 10 pages. Pakistan, Lahore, Karachi, Islamabad, dandruff, hair fall, shiny hair, hair growth, dry and frizzy hair. Har page par "Quick answer", FAQ aur products.
- Naya page ya city add karna ho to `lib/guides.ts` mein ek entry badhayein.

Launch ke baad: Google Search Console mein domain add karke `/sitemap.xml` submit karein, Bing Webmaster Tools mein bhi.

## Naye pages aur admin

- Burger menu: Home, Shop, Guides, About us, Contact us, Become a reseller.
- `/reseller` aur `/contact` ke forms ka data admin ke **Messages** page mein aata hai (email format aur domain check, spam trap, ek email se ghante mein 5 se zyada nahi).
- About / Contact / Reseller ka text admin ke **Site text** se badalta hai.
- Naye columns (receipt, courier, tracking) aur Messages table ke liye deploy se pehle dobara `npx prisma db push` chalayein.

## Zaroori baatein

- Photos ka total size har save par 4 MB se kam rakhein (Vercel ki limit).
- Site text aur guides mein jo claims hain (cold infused, no mineral oil, wagaira) sirf sample hain. Sirf wohi rakhein jo aapki asal products par sachi hon.
- Guides mein bimari ka ilaaj ka dawa nahi kiya gaya, yeh jaan boojh kar hai. Isko na badlein.
- Order bante hi stock kam hota hai. Jhoote ya adhoore order ko admin Cancel kare to stock wapas aa jata hai.
