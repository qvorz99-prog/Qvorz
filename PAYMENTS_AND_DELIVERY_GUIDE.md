# Payment aur delivery guide (pehli dafa wale ke liye)

## 1. Roz ka kaam

1. Admin > Orders kholein. Naye orders "NEW" hote hain.
2. **COD order:** customer ko call ya WhatsApp karke confirm karein, phir status Confirmed karein.
3. **JazzCash / Easypaisa order:** order kholein, receipt dekhein. Apni app mein check karein ke paise aaye hain aur amount sahi hai. Phir **Approve payment**. Galat ho to **Reject**.
4. Parcel pack karein aur courier ko dein (neeche dekhein).
5. Order page par courier ka naam aur tracking ID likhein, status **Shipped** karein, Save dabayein.
6. **Send update on WhatsApp** dabayein: customer ko order ka link aur tracking ID chali jati hai.
7. Parcel pohanch jaye to status **Delivered** karein.

## 2. Courier kaise chunein

Pakistan mein aam options: PostEx, Trax, Leopards, TCS, BlueEx, M&P, Call Courier. Do ya teen se rate, COD ki policy aur pickup ke baare mein poochein, phir ek se shuru karein. Rates aur sharaait badalte rehte hain, is liye unki website ya sales se khud confirm karein.

Parcel book karte waqt:
- COD order mein "COD amount" = order ka **Total** (delivery Rs 200 ke saath).
- Wallet se paid order mein COD amount **0** rakhein, warna customer se dobara paise liye jayenge.
- Courier ek tracking number deta hai. Wohi admin mein Tracking ID mein jata hai.

## 3. Delivery mein kitne din

Yeh andaza hai, pakka wada nahi. Couriers aam taur par bare shehron mein 1 se 2 din batate hain. Dur daraz ya choti jagahon mein zyada lagta hai. Customer se wada karne ke liye **3 se 5 working din** ek mehfooz andaza hai. Isay Site text > Delivery se badal sakte hain. Apne courier se apne shehron ke liye khud poochein aur uske mutabiq likhein.

## 4. Pata kaise chale ke parcel pohanch gaya

- Courier ki website ya app par tracking ID daal kar status dekhein. Aksar courier customer ko SMS bhi bhejta hai.
- Courier ka status "Delivered" ho to admin mein Delivered karein.
- Chahein to customer ko WhatsApp par poochein ke order mil gaya.

## 5. Customer ko tracking ID kaise milti hai

- Aap **Send update on WhatsApp** se bhejte hain.
- Customer khud `/track` par order number (checkout ke baad nazar aata hai, jaise #1001) aur phone number daal kar order page khol sakta hai. Wahan courier aur tracking ID nazar aati hai.
- Tracking abhi haath se hoti hai. Courier ke API se khud update lena baad mein add ho sakta hai.

## 6. COD ke paise

COD ke paise courier pehle apne paas rakhta hai aur phir aap ko transfer karta hai. Kitne din mein, yeh courier par hai (Leopards weekly batata hai). Courier se confirm karein aur apna hisaab rakhein.
