import { DELIVERY, money } from "./format";

export function homeFaqs(eta = "3 to 5 working days") {
  return [
    {
      q: "Do you deliver hair oil across Pakistan?",
      a: `Yes. QVORZ delivers to Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and other cities across Pakistan. Delivery is a flat ${money(DELIVERY)} per order.`,
    },
    {
      q: "Can I pay cash on delivery?",
      a: "Yes. Cash on delivery is available, and you can also pay by JazzCash or Easypaisa. We confirm COD orders by phone before dispatch, so please enter a working phone number at checkout.",
    },
    {
      q: "How long does delivery take?",
      a: `Orders usually arrive in ${eta} after dispatch. Remote areas can take longer. You get a tracking ID once your parcel is shipped, and you can follow it on our Track order page.`,
    },
    {
      q: "How much is delivery?",
      a: `Delivery is a flat ${money(DELIVERY)} on every order, whatever the city or the number of bottles.`,
    },
    {
      q: "How do I use hair oil?",
      a: "Warm a few drops between your palms, massage into the scalp with your fingertips for a few minutes, and spread the rest through the lengths. Leave it for an hour or overnight, then shampoo. Do a patch test on your inner arm first if you have sensitive skin.",
    },
    {
      q: "Which hair oil is best for hair fall, dandruff or shine?",
      a: "It depends on the cause. Hair oil can reduce dryness and breakage and add shine, but it does not treat medical hair loss or fungal dandruff. Our guides explain what to look for in each case and when to see a doctor.",
    },
  ];
}
