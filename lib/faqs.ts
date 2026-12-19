import { DELIVERY, money } from "./format";

export function homeFaqs(eta = "3 to 5 working days") {
  const groups = faqGroups(eta);
  const by = (t: string) => groups.find((g) => g.title === t)?.faqs ?? [];
  const pick = (list: { q: string; a: string }[], qs: string[]) =>
    qs.map((q) => list.find((f) => f.q === q)).filter((f): f is { q: string; a: string } => !!f);
  return [
    // the other things people search for
    ...by("Choosing a hair oil"),
    ...pick(by("Using hair oil"), ["How do I use hair oil?"]),
    ...pick(by("Delivery and tracking"), ["Do you deliver across Pakistan?", "How long does delivery take?", "How much is delivery?"]),
    ...pick(by("Ordering and payment"), ["Which payment methods do you accept?", "Is cash on delivery available?"]),
  ];
}

export type FaqGroup = { title: string; faqs: { q: string; a: string }[] };

// The full question bank used on /faq, in llms.txt and in the FAQ schema.
export function faqGroups(eta = "3 to 5 working days"): FaqGroup[] {
  const d = money(DELIVERY);
  return [
    {
      title: "Ordering and payment",
      faqs: [
        { q: "How do I order hair oil from QVORZ?", a: "Open a product, choose the quantity, tap Add to cart or Buy now, then enter your name, email, phone and full address at checkout and pick a payment method." },
        { q: "Which payment methods do you accept?", a: "Cash on delivery, JazzCash and Easypaisa." },
        { q: "How do I pay by JazzCash or Easypaisa?", a: "Choose JazzCash or Easypaisa at checkout. You will see our account number. Send the exact order total from your app, upload a screenshot of the receipt, and place the order. We check the payment and confirm your order." },
        { q: "How long does JazzCash or Easypaisa payment approval take?", a: "We check receipts during working hours and confirm as soon as the payment is verified. If a receipt is unclear we ask you to upload it again from your order page." },
        { q: "Is cash on delivery available?", a: "Yes, across Pakistan. We call or message you to confirm a COD order before we dispatch it, so please enter a working phone number." },
        { q: "Why do you need my phone number and email?", a: "The phone number is for order confirmation and the courier. The email is for your order details. We check that the email address format and domain are valid." },
        { q: "Can I change or cancel my order?", a: "Message us on WhatsApp or call as soon as possible, before the order is shipped. Once a parcel is with the courier it cannot be changed." },
        { q: "Do you charge anything besides the product price?", a: `No. Delivery is a flat ${d} per order, whatever the city or the number of bottles. There are no other fees at checkout.` },
      ],
    },
    {
      title: "Delivery and tracking",
      faqs: [
        { q: "Do you deliver across Pakistan?", a: `Yes. We deliver to Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta and other cities and towns. Delivery is a flat ${d} per order.` },
        { q: "How long does delivery take?", a: `Orders usually arrive in ${eta} after dispatch. Remote areas can take longer.` },
        { q: "How much is delivery?", a: `Delivery is a flat ${d} on every order.` },
        { q: "How do I track my order?", a: "Open the Track order page, enter your order number and the phone number used at checkout, and you will see the status. Once your parcel ships we also show the courier name and tracking ID, which you can use on the courier's website." },
        { q: "Where do I find my order number?", a: "It is shown on the page after you place your order, for example #1001, and in the WhatsApp message we send when your order ships." },
        { q: "How will I know my parcel has been shipped?", a: "Your order page changes to Shipped and shows the courier and tracking ID. We also send you the update on WhatsApp." },
        { q: "Do you deliver hair oil to Lahore?", a: `Yes. Lahore orders get the same flat ${d} delivery and cash on delivery.` },
        { q: "Do you deliver hair oil to Karachi?", a: `Yes. Karachi orders get the same flat ${d} delivery and cash on delivery.` },
        { q: "Do you deliver hair oil to Islamabad and Rawalpindi?", a: `Yes. Both get the same flat ${d} delivery and cash on delivery.` },
      ],
    },
    {
      title: "Choosing a hair oil",
      faqs: [
        { q: "What is the best hair oil for hair fall in Pakistan?", a: "No oil stops medical hair loss. For hair fall caused by dryness and breakage, a nourishing oil used in a regular scalp massage helps keep hair supple. If shedding is heavy or lasts for months, ask a doctor about iron, vitamin D and thyroid tests." },
        { q: "What is the best hair oil for shiny hair?", a: "Light oils such as argan, almond or jojoba smooth the hair surface and add shine. Use only two or three drops on damp hair, mainly on the mid-lengths and ends." },
        { q: "What is the best hair oil for smooth and silky hair?", a: "A few drops of a light oil on damp hair after washing makes the strands feel smoother and less tangled. Trimming split ends and limiting heat styling matter as much." },
        { q: "Is rosemary hair oil good for hair?", a: "Rosemary oil is popular for scalp care. Research is limited: one small study compared it with 2% minoxidil. Treat it as a care step, not a medical treatment, and patch test first." },
        { q: "Is onion hair oil good for hair fall?", a: "Evidence is weak. It can be a pleasant massage oil, but it does not treat medical hair loss and can irritate sensitive skin, so patch test first." },
        { q: "What is the best hair oil for dandruff?", a: "Oil does not cure dandruff, which is usually caused by a yeast on the scalp. Use an anti-dandruff shampoo and see a doctor if it persists. A light oil can ease dryness if your flakes are from a dry scalp." },
        { q: "Which hair oil is best for hair growth?", a: "No oil is proven to speed up growth. Oils can help you keep length by reducing breakage. A scalp massage routine, good nutrition and gentle handling matter most." },
        { q: "Which hair oil is best for dry and frizzy hair?", a: "Richer oils such as coconut, almond or argan, applied to damp ends, seal in moisture and reduce frizz." },
        { q: "Which hair oil is best for an oily scalp?", a: "Use a light oil on the lengths and ends only, keep it away from the roots, and wash it out within an hour or two." },
        { q: "Which hair oil is best for winter?", a: "A richer oil massaged into the scalp once or twice a week, then washed out with lukewarm water, helps with winter dryness." },
        { q: "What should I look for on a hair oil label?", a: "Named oils and botanicals, no mineral oil as the main ingredient, and clear information on size and how to use it." },
      ],
    },
    {
      title: "Using hair oil",
      faqs: [
        { q: "How do I use hair oil?", a: "Warm a small amount between your palms, massage it into the scalp with your fingertips for a few minutes, and spread the rest through the lengths. Leave it for an hour or overnight, then shampoo." },
        { q: "How often should I oil my hair?", a: "Once or twice a week is enough for most people." },
        { q: "Should I oil my hair overnight?", a: "You can, if your scalp is not oily or sensitive. Tie your hair loosely and use an old pillowcase. Otherwise one to two hours is enough." },
        { q: "Can I use hair oil every day?", a: "A drop or two on the ends is fine daily for dry hair. Avoid the roots if your scalp is oily." },
        { q: "How much hair oil should I use?", a: "For the scalp, about a teaspoon. For shine on the lengths, two or three drops. Start with less." },
        { q: "How long before I see results?", a: "Hair can look softer and shinier within weeks. Changes in length or thickness, if any, take months." },
        { q: "Should I do a patch test first?", a: "Yes. Put a little oil on your inner arm and wait a day. Stop using it if you get redness, itching or burning." },
        { q: "Can hair oil cause hair fall or pimples?", a: "Heavy oil left on for days can block pores and cause breakouts around the hairline. Wash it out on time and avoid tight styles with oiled hair." },
      ],
    },
    {
      title: "About QVORZ",
      faqs: [
        { q: "What is QVORZ?", a: "QVORZ is a Pakistani hair oil brand. We sell small-batch hair oils online and deliver across Pakistan." },
        { q: "Can I become a QVORZ reseller?", a: "Yes. Open the Become a reseller page and leave your email and details. We reply by email." },
        { q: "How can I contact QVORZ?", a: "Use the Contact page, call us or message us on WhatsApp. The details are in the footer of every page." },
      ],
    },
  ];
}

export const allFaqs = (eta?: string) => faqGroups(eta).flatMap((g) => g.faqs);

type FaqProduct = { name: string; size: string; price: number; oldPrice: number | null; stock: number; inStock: boolean; tagline: string };

// Questions generated from a product's own data, for the product page and its schema.
export function productFaqs(p: FaqProduct, eta = "3 to 5 working days", sizes: { label: string; price: number }[] = []) {
  const label = `${p.name}${p.size ? " " + p.size : ""}`;
  const ok = p.inStock && p.stock > 0;
  const out = [
    { q: `What is the price of ${label} in Pakistan?`, a: `${label} costs ${money(p.price)}${p.oldPrice && p.oldPrice > p.price ? `, reduced from ${money(p.oldPrice)}` : ""}. Delivery is a flat ${money(DELIVERY)} per order.` },
    { q: `Is ${p.name} in stock?`, a: ok ? `Yes, ${p.name} is in stock${p.stock <= 5 ? `, with only ${p.stock} left` : ""}.` : `${p.name} is currently out of stock.` },
  ];
  if (sizes.length > 1) {
    out[0] = { q: `What is the price of ${p.name} in Pakistan?`, a: `${sizes.map((v) => `${v.label} costs ${money(v.price)}`).join(", ")}. Delivery is a flat ${money(DELIVERY)} per order.` };
    out.push({ q: `What sizes does ${p.name} come in?`, a: `${p.name} comes in ${sizes.map((v) => v.label).join(" and ")}.` });
  } else if (p.size) out.push({ q: `What size is ${p.name}?`, a: `${p.name} comes in ${p.size}.` });
  out.push(
    { q: `Can I get ${p.name} with cash on delivery?`, a: "Yes. Cash on delivery is available across Pakistan, and you can also pay by JazzCash or Easypaisa." },
    { q: `How long will ${p.name} take to arrive?`, a: `Orders usually arrive in ${eta} after dispatch. Remote areas can take longer. You get a tracking ID when it ships.` },
    { q: `How do I use ${p.name}?`, a: "Warm a few drops between your palms, massage into the scalp for a few minutes, spread through the lengths, leave for an hour or overnight, then shampoo. Do a patch test on your inner arm first." },
  );
  return out;
}
