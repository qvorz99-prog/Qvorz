import { DELIVERY, money } from "./format";
import { MORE_GUIDES } from "./guides-more";

export type Guide = {
  slug: string;
  kind: "country" | "city" | "concern";
  label: string; // short link text
  title: string; // <title>
  h1: string;
  description: string;
  quick: string; // direct answer, 40-70 words, for answer engines
  sections: { h: string; p: string[] }[];
  faqs: { q: string; a: string }[];
};

const delivery = () => `Delivery is a flat ${money(DELIVERY)} per order and cash on delivery is available.`;

function city(name: string, climate: string, tip: string): Guide {
  const slug = `hair-oil-in-${name.toLowerCase()}`;
  return {
    slug,
    kind: "city",
    label: `Hair oil in ${name}`,
    title: `Hair Oil in ${name} | Buy Online, Cash on Delivery`,
    h1: `Hair oil in ${name}`,
    description: `Buy hair oil online in ${name}. Small-batch QVORZ oils with cash on delivery and flat ${money(DELIVERY)} delivery to ${name}. Tips for choosing an oil for ${name}'s weather.`,
    quick: `You can order QVORZ hair oil online and have it delivered to ${name}. ${delivery()} ${climate} Choose a lighter oil if your scalp gets oily, and a richer one if your hair is dry.`,
    sections: [
      {
        h: `Choosing a hair oil in ${name}`,
        p: [
          climate,
          tip,
          "Look at the ingredient list before the front label. A good hair oil should name its oils and botanicals clearly. Many cheap oils are mostly mineral oil, which coats the hair but does not feed the scalp.",
        ],
      },
      {
        h: `Ordering to ${name}`,
        p: [
          `Add your oil to the cart, enter your ${name} address and phone number, and choose cash on delivery or card. We call to confirm COD orders before dispatch. ${delivery()}`,
        ],
      },
    ],
    faqs: [
      { q: `Do you deliver hair oil to ${name}?`, a: `Yes. We deliver to ${name} and across Pakistan. ${delivery()}` },
      { q: `Is cash on delivery available in ${name}?`, a: "Yes. Pay in cash when the parcel arrives. We confirm the order by phone first." },
      { q: `Which hair oil is best for ${name}'s weather?`, a: `${climate} In general, a lighter oil suits oily or humid conditions and a richer oil suits dry conditions.` },
    ],
  };
}

export const GUIDES: Guide[] = [
  {
    slug: "hair-oil-in-pakistan",
    kind: "country",
    label: "Hair oil in Pakistan",
    title: "Best Hair Oil in Pakistan (2026) | Natural Oils, Delivered Nationwide",
    h1: "Hair oil in Pakistan",
    description: `Buy natural hair oil in Pakistan. QVORZ makes small-batch oils with no mineral oil, with cash on delivery and flat ${money(DELIVERY)} delivery nationwide.`,
    quick: `QVORZ sells small-batch hair oils online in Pakistan with no mineral oil. We deliver nationwide for a flat ${money(DELIVERY)} and accept cash on delivery. Pick an oil by your main concern: dryness, hair fall, dandruff-prone scalp or shine. Read the ingredient list first, since many cheap oils are mostly mineral oil.`,
    sections: [
      {
        h: "How to choose a hair oil in Pakistan",
        p: [
          "Start with your hair and scalp, not the brand. Dry, frizzy hair usually likes richer oils such as coconut, almond or argan. An oily or flaky scalp usually does better with a lighter oil, used in a smaller amount and washed out sooner.",
          "Climate matters too. Pakistan ranges from humid coastal Karachi to dry, cold winters in Islamabad and Peshawar, and very hot summers in Lahore and Multan. Many people use a lighter oil in summer and a richer one in winter.",
          "Check the label. Oils made from named plant oils and botanicals are a better sign than a product that lists only 'mineral oil' or 'fragrance'.",
        ],
      },
      {
        h: "How to use hair oil",
        p: [
          "Warm a few drops between your palms. Massage into the scalp with your fingertips for three to five minutes, then comb the rest through the lengths. Leave it for an hour or overnight and shampoo well. Patch test on your inner arm first if your skin is sensitive.",
        ],
      },
      { h: "Ordering from QVORZ", p: [`${delivery()} We confirm cash on delivery orders by phone before dispatch.`] },
    ],
    faqs: [
      { q: "What is the best hair oil in Pakistan?", a: "There is no single best oil. The right one depends on your hair type and concern. Look for named plant oils, no mineral oil, and choose lighter or richer to suit your scalp and the season." },
      { q: "Does QVORZ deliver all over Pakistan?", a: `Yes, to Lahore, Karachi, Islamabad and other cities. ${delivery()}` },
      { q: "How often should I oil my hair?", a: "Once or twice a week suits most people. Oily or flaky scalps may prefer once a week, left on for a shorter time." },
    ],
  },
  city("Lahore", "Lahore has very hot summers and dry, cool winters, so hair and scalp swing between sweaty and dry through the year.", "In summer, use a few drops and wash out within a few hours so sweat and oil do not build up. In winter, a richer oil left overnight helps with dryness."),
  city("Karachi", "Karachi is humid for much of the year, which can leave hair frizzy and the scalp oily.", "Choose a light oil, apply mostly to the lengths and ends, and avoid heavy overnight applications on an oily scalp."),
  city("Rawalpindi", "Rawalpindi has hot summers and cool, fairly dry winters, so hair is oily in summer and dry in winter.", "Use a light oil on the lengths in summer and a richer oil once or twice a week in winter."),
  city("Faisalabad", "Faisalabad has very hot summers and dusty air, which can leave the scalp sweaty and hair dry at the ends.", "Wash after oiling within a few hours in summer and focus oil on the ends."),
  city("Multan", "Multan is among the hottest cities in Pakistan in summer, with dry air that dries out the scalp and ends.", "Oil the ends and mid-lengths, use less on the roots in the heat and shampoo regularly."),
  city("Peshawar", "Peshawar has hot summers and cool winters with dust in the air, so hair can get dry and dull.", "A richer oil once a week in winter and a light oil in summer works well."),
  city("Gujranwala", "Gujranwala has hot, humid summers during the monsoon and cool winters.", "Choose a light oil in humid months and keep a richer one for winter."),
  city("Hyderabad", "Hyderabad is hot for most of the year with warm, sometimes humid air that can make the scalp sweaty.", "Keep oiling sessions short in the heat and wash it out the same day."),
  city("Sialkot", "Sialkot has humid, rainy summers and cool winters, so frizz in monsoon and dryness in winter are common.", "Use a few drops of a light oil on the ends for frizz and a richer oil in winter."),
  city("Quetta", "Quetta has cold, very dry winters, which strip moisture from the scalp and make hair brittle.", "Oil twice a week in winter with a richer oil and wash with lukewarm water."),
  city("Islamabad", "Islamabad has cold, dry winters and warm summers, and dry air often means a tight, flaky scalp in winter.", "A richer oil massaged into the scalp once a week in winter can ease dryness. Use less in summer."),
  {
    slug: "best-hair-oil-for-dandruff",
    kind: "concern",
    label: "Best hair oil for dandruff",
    title: "Best Hair Oil for Dandruff: What Helps and What Doesn't",
    h1: "Best hair oil for dandruff",
    description: "Which hair oil is best for dandruff? How oils can help a dry, flaky scalp, when they make things worse, and when to use an anti-dandruff shampoo or see a doctor.",
    quick: "No hair oil cures dandruff. Dandruff is often linked to a yeast called Malassezia or to a dry scalp. A light oil can ease dryness from a dry scalp, but heavy oil can worsen oily flaking. For persistent or itchy flakes, use an anti-dandruff shampoo with ketoconazole or zinc pyrithione and see a dermatologist if it does not clear.",
    sections: [
      {
        h: "Dry scalp or dandruff?",
        p: [
          "Small, white, dry flakes that come with a tight scalp are often dry scalp. Larger, yellowish or greasy flakes with itching are more typical of dandruff, which is linked to the yeast Malassezia and an inflamed scalp.",
          "The two need different care. A light oil can help a dry scalp. For true dandruff, a medicated shampoo does the main work.",
        ],
      },
      {
        h: "How to use oil if you have a flaky scalp",
        p: [
          "Use a small amount of a light oil, massage it in, and wash it out after one to two hours instead of leaving it overnight. Always shampoo properly afterwards. Do a patch test first, because some oils irritate sensitive scalps.",
          "If flakes get worse after oiling, stop and switch to a medicated shampoo. Oil left on the scalp can feed Malassezia.",
        ],
      },
      { h: "When to see a doctor", p: ["See a dermatologist if you have red patches, thick scaling, hair loss, or flakes that do not improve after a few weeks of treatment."] },
    ],
    faqs: [
      { q: "Can hair oil cure dandruff?", a: "No. Oil may relieve dryness but it does not treat the cause of dandruff. Medicated shampoos with ketoconazole or zinc pyrithione are the usual first step." },
      { q: "Should I oil my scalp if I have dandruff?", a: "Only if the flakes are dry. Use a little, wash it out within a couple of hours, and stop if it gets worse." },
      { q: "Which oil is best for a dry, flaky scalp?", a: "Light oils such as jojoba, almond or argan are commonly used. Heavy oils may be too much on a scalp that is already oily." },
    ],
  },
  {
    slug: "best-hair-oil-for-hair-fall",
    kind: "concern",
    label: "Best hair oil for hair fall",
    title: "Best Hair Oil for Hair Fall in Pakistan (2026) | Honest Guide",
    h1: "Best hair oil for hair fall",
    description: "Which hair oil is best for hair fall? What oil can and cannot do, how to reduce breakage, and when to get your iron, vitamin D and thyroid checked.",
    quick: "Losing 50 to 100 hairs a day is normal. Hair oil cannot stop hair loss caused by genetics, hormones or nutrient deficiency, but it can reduce breakage from dryness and make a scalp massage routine easier. If shedding is heavy or lasts for months, ask a doctor about iron, vitamin D and thyroid tests.",
    sections: [
      {
        h: "Hair fall versus breakage",
        p: [
          "Hair that falls out from the root has a small white bulb at the end. Hair that snaps part-way along has no bulb and is breakage. Oil helps most with breakage, because it softens dry hair and reduces friction when you comb.",
        ],
      },
      {
        h: "What oil can do",
        p: [
          "Regular scalp massage with oil improves the feel of the scalp and keeps hair supple. Popular choices include amla, onion, castor, coconut and rosemary-infused oils. Evidence that any oil grows new hair is limited, so treat it as care, not treatment.",
        ],
      },
      {
        h: "Common causes worth checking",
        p: ["Low iron, low vitamin D, thyroid problems, stress, crash dieting, childbirth and some medicines can all increase shedding. A doctor can test for these."],
      },
    ],
    faqs: [
      { q: "Does hair oil stop hair fall?", a: "Not on its own. It can reduce breakage and improve the condition of your hair, but it does not treat medical causes of hair loss." },
      { q: "How much hair fall is normal?", a: "About 50 to 100 hairs a day is considered normal. More than that for several weeks is worth discussing with a doctor." },
      { q: "How often should I oil for hair fall?", a: "Once or twice a week, with a gentle massage and no tight pulling or combing while the hair is soaked in oil." },
    ],
  },
  {
    slug: "best-hair-oil-for-shiny-hair",
    kind: "concern",
    label: "Best hair oil for shiny hair",
    title: "Hair Oil for Shiny Hair in Pakistan | Best Oils for Shine",
    h1: "Best hair oil for shiny hair",
    description: "Which hair oil gives the most shine? How oil smooths the hair cuticle, which lighter oils work best, and how to apply a few drops without greasy hair.",
    quick: "Oil adds shine by smoothing the outer hair cuticle so it reflects light. For shine without greasiness, use a lighter oil such as argan, jojoba or almond, and apply only two or three drops on damp hair, concentrated on the mid-lengths and ends rather than the scalp.",
    sections: [
      {
        h: "Why oil makes hair shine",
        p: ["Damaged or dry hair has a rough cuticle that scatters light and looks dull. A thin film of oil lies over the cuticle and makes the surface smoother, so hair looks glossier and tangles less."],
      },
      {
        h: "How to apply",
        p: [
          "Rub two or three drops between your palms and glide them over damp or dry hair from mid-lengths to ends. Start with less than you think you need. Heavy application looks greasy, especially on fine hair.",
        ],
      },
      { h: "Other things that help shine", p: ["Rinse with cooler water, trim split ends, limit heat styling, and use a conditioner suited to your hair type."] },
    ],
    faqs: [
      { q: "Which oil gives the most shine?", a: "Light oils such as argan, jojoba and almond are popular for shine because they spread thinly. The best choice depends on your hair texture." },
      { q: "Will oil make my hair greasy?", a: "Only if you use too much. Two or three drops on the lengths is enough for most people." },
      { q: "Can I use hair oil every day?", a: "A very small amount on the ends is fine daily for dry hair. Oily scalps should keep oil away from the roots." },
    ],
  },
  {
    slug: "best-hair-oil-for-hair-growth",
    kind: "concern",
    label: "Best hair oil for hair growth",
    title: "Best Hair Oil for Hair Growth: Honest Guide",
    h1: "Best hair oil for hair growth",
    description: "Which hair oil is best for hair growth? What the evidence says about rosemary, onion and castor oil, and how to keep hair long by reducing breakage.",
    quick: "Hair grows from the follicle at about a centimetre a month, and no oil has been proven to speed that up. Oils can help you keep length by reducing breakage. Evidence for rosemary oil is limited, with one small study comparing it to 2% minoxidil. A scalp massage routine, good nutrition and gentle handling matter most.",
    sections: [
      {
        h: "What actually limits length",
        p: ["Most people lose length through breakage and split ends, not slow growth. Keeping the lengths moisturised and avoiding harsh heat and tight styles helps you keep what you grow."],
      },
      {
        h: "Oils people commonly use",
        p: ["Rosemary, onion, castor, amla and coconut oils are widely used for scalp care. Research is limited and results vary, so expect better hair condition, not guaranteed new growth."],
      },
      { h: "Routine", p: ["Massage a small amount into the scalp for a few minutes once or twice a week. Be consistent for a few months before judging results."] },
    ],
    faqs: [
      { q: "Does castor oil make hair grow faster?", a: "There is little reliable evidence that it does. It can coat the hair and reduce breakage, but it is thick, so use a small amount." },
      { q: "How long before I see results from hair oil?", a: "Hair condition can look better within weeks. Changes in length take months because hair grows slowly." },
      { q: "Can hair oil regrow hair on bald patches?", a: "No. Patchy or sudden hair loss needs a medical check." },
    ],
  },
  {
    slug: "best-hair-oil-for-dry-frizzy-hair",
    kind: "concern",
    label: "Best hair oil for dry, frizzy hair",
    title: "Best Hair Oil for Dry and Frizzy Hair",
    h1: "Best hair oil for dry and frizzy hair",
    description: "Which hair oil is best for dry, frizzy hair? How to seal in moisture, which oils to try, and how to apply oil on damp hair for softer, smoother lengths.",
    quick: "Oil does not add water to dry hair, it seals in the moisture that is already there. For dry, frizzy hair, apply a few drops of a richer oil such as coconut, almond or argan on damp hair after washing, focusing on the ends, then let it air dry.",
    sections: [
      {
        h: "Why hair gets dry and frizzy",
        p: ["Frizz appears when the hair cuticle lifts and absorbs humidity. Heat styling, sun, hard water and bleaching all increase dryness."],
      },
      {
        h: "How to use oil for frizz",
        p: ["Apply to towel-dried hair so the oil seals in moisture. Use a small amount, work from the ends upward, and avoid the roots if your scalp is oily. For a deeper treatment, leave oil on the lengths for an hour before washing."],
      },
    ],
    faqs: [
      { q: "Should I oil wet or dry hair for frizz?", a: "Damp hair is best, because the oil seals in the moisture. A drop on dry ends can tame flyaways later." },
      { q: "Which oil is best for very dry hair?", a: "Richer oils like coconut, almond and argan are common choices. Fine hair may prefer lighter amounts." },
      { q: "Can I oil my hair overnight?", a: "Yes, for dry hair. Use a small amount and tie hair loosely. Oily scalps should wash it out sooner." },
    ],
  },
  {
    slug: "best-hair-oil-for-smooth-and-silky-hair",
    kind: "concern",
    label: "Best hair oil for smooth and silky hair",
    title: "Hair Oil for Smooth and Silky Hair in Pakistan | Best Oils",
    h1: "Best hair oil for smooth and silky hair",
    description: `Which hair oil gives smooth, silky hair? How oil softens the hair surface, which light oils to try, and how to apply it. Cash on delivery, flat ${money(DELIVERY)} delivery in Pakistan.`,
    quick: "Silky hair is mostly smooth hair: the outer cuticle lies flat, so the strand feels soft and slides through your fingers. A few drops of a light oil such as argan, almond or jojoba on damp hair, kept mainly on the mid-lengths and ends, helps the surface feel smoother. Trimming split ends and limiting heat matter as much as the oil.",
    sections: [
      {
        h: "What makes hair feel silky",
        p: ["Hair feels rough when the cuticle is lifted by heat, sun, hard water or bleaching. Oil does not repair damage, but a thin film over the strand makes it feel softer and reduces tangles and friction."],
      },
      {
        h: "How to apply oil for a silky finish",
        p: [
          "Wash and towel-dry your hair. Rub two or three drops between your palms and smooth them over the mid-lengths and ends. Comb gently with a wide-tooth comb and let your hair air dry.",
          "Fine hair needs even less. If hair looks heavy or flat, use fewer drops or move the oil away from the roots.",
        ],
      },
      {
        h: "Habits that help",
        p: ["Use a conditioner every wash, trim split ends every few months, turn heat tools down, and sleep with hair loosely tied or on a silk or satin pillowcase."],
      },
    ],
    faqs: [
      { q: "Which hair oil is best for smooth and silky hair?", a: "Light oils such as argan, almond and jojoba are popular because they spread thinly. The best choice depends on how thick, dry or fine your hair is." },
      { q: "How many drops of oil should I use for silky hair?", a: "Two or three drops for shoulder-length hair, a few more for long or thick hair. Start small and add only if needed." },
      { q: "Should I oil damp or dry hair for smoothness?", a: "Damp hair is best, because the oil seals in the moisture. A single drop on dry ends can smooth flyaways later." },
      { q: "Will hair oil make my hair silky permanently?", a: "No. Oil improves how hair feels and looks while it is on the strand. Lasting softness comes from reducing damage over time." },
    ],
  },
  {
    slug: "rosemary-hair-oil-in-pakistan",
    kind: "concern",
    label: "Rosemary hair oil in Pakistan",
    title: "Rosemary Hair Oil in Pakistan | Benefits, Use and What to Know",
    h1: "Rosemary hair oil in Pakistan",
    description: `Rosemary hair oil explained: what the research says, how to use it safely, and how to order rosemary-based hair oil in Pakistan with cash on delivery and flat ${money(DELIVERY)} delivery.`,
    quick: "Rosemary oil is a plant oil widely used in scalp massage. One small 2015 study of 100 people compared it with 2% minoxidil over six months and reported similar results, but that is a single small study and does not mean it works for everyone. Use a ready-made hair oil or a properly diluted blend, patch test first, and give it several months.",
    sections: [
      {
        h: "What rosemary hair oil is",
        p: ["Rosemary hair oil is either rosemary essential oil blended into a carrier oil, or rosemary leaves infused into oils such as coconut, castor or olive. Pure rosemary essential oil is strong and should never be applied to the scalp undiluted."],
      },
      {
        h: "What the evidence says",
        p: [
          "Research is limited. The best-known study was small and short, and it does not show that rosemary oil regrows hair for everybody. Treat it as a scalp-care step that you enjoy, not a medical treatment.",
          "Sudden, patchy or heavy hair loss needs a doctor, not an oil.",
        ],
      },
      {
        h: "How to use it",
        p: [
          "Do a patch test on your inner arm and wait a day. Warm a small amount of a ready-made rosemary hair oil, massage it into the scalp for a few minutes, leave it for one hour or overnight, then shampoo. Once or twice a week is plenty.",
          "If you are pregnant, breastfeeding or have a skin condition, ask a doctor before using rosemary oil.",
        ],
      },
      {
        h: "Buying rosemary hair oil in Pakistan",
        p: [`Check that the label names the oils used and says how much rosemary is in the blend. Be careful with very cheap oils that are mostly mineral oil. ${delivery()}`],
      },
    ],
    faqs: [
      { q: "Does rosemary oil help hair growth?", a: "Evidence is limited. One small study compared it with 2% minoxidil and found similar results over six months, but more research is needed. Do not expect guaranteed growth." },
      { q: "Can I apply rosemary essential oil directly to my scalp?", a: "No. It must be diluted in a carrier oil. Undiluted essential oils can irritate the skin." },
      { q: "How often should I use rosemary hair oil?", a: "Once or twice a week, massaged in for a few minutes and washed out after an hour or overnight." },
      { q: "How long before I see a difference?", a: "Hair condition can feel better within weeks. Changes in thickness or length, if any, take several months." },
      { q: "Is rosemary hair oil safe for everyone?", a: "Most people tolerate it, but patch test first. Ask a doctor if you are pregnant, breastfeeding or have eczema or another scalp condition." },
    ],
  },
  {
    slug: "onion-hair-oil-for-hair-fall",
    kind: "concern",
    label: "Onion hair oil for hair fall",
    title: "Onion Hair Oil for Hair Fall in Pakistan | Does It Work?",
    h1: "Onion hair oil for hair fall",
    description: `Does onion hair oil help hair fall? What it is, what research exists, how to use it and avoid the smell, and how to order onion hair oil in Pakistan with cash on delivery.`,
    quick: "Onion hair oil is made with onion extract or onion-infused oils. It is popular for hair fall, but research is very limited and it does not treat medical hair loss. It can still be a pleasant scalp-massage oil. Patch test first, because onion extract can irritate sensitive skin, and wash it out after one to two hours.",
    sections: [
      {
        h: "Why people use onion oil",
        p: ["Onion is rich in sulphur compounds and has a long history in home hair remedies. A small number of studies have looked at onion juice for patchy hair loss, but the evidence is weak and results vary."],
      },
      {
        h: "How to use it",
        p: [
          "Patch test on your inner arm first. Massage a small amount into the scalp, leave it for one to two hours, then shampoo well. Once a week is enough to start with.",
          "The smell can linger. Washing with a gentle shampoo and a final rinse with diluted lemon water or apple cider vinegar helps some people.",
        ],
      },
      {
        h: "When to see a doctor",
        p: ["Heavy shedding for several weeks, bald patches or a widening part need a medical check for iron, vitamin D, thyroid and hormones. Oil cannot treat these."],
      },
    ],
    faqs: [
      { q: "Does onion oil stop hair fall?", a: "There is no reliable proof that it does. It may reduce breakage by moisturising the hair, but it does not treat medical causes of hair loss." },
      { q: "How do I get rid of the onion smell?", a: "Shampoo twice, rinse thoroughly and use a conditioner on the lengths. A light scented final rinse helps." },
      { q: "Can onion oil irritate my scalp?", a: "Yes, in some people. Patch test first and stop using it if you get redness, itching or burning." },
      { q: "How often should I use onion hair oil?", a: "Once or twice a week. Leave it on for one to two hours rather than overnight if your skin is sensitive." },
    ],
  },
  {
    slug: "best-hair-oil-for-oily-scalp",
    kind: "concern",
    label: "Best hair oil for oily scalp",
    title: "Best Hair Oil for Oily Scalp in Pakistan | Light Oils and Tips",
    h1: "Best hair oil for oily scalp",
    description: "Can you use hair oil on an oily scalp? Which light oils to choose, how to keep them off the roots, and how to wash out so hair stays fresh in hot, humid weather.",
    quick: "You can use hair oil with an oily scalp if you keep it to the lengths and ends and choose a light oil such as jojoba, argan or almond. Skip heavy oils at the roots, wash out within an hour or two, and shampoo thoroughly. If your scalp is itchy or flaky as well, it may be dandruff, which needs a different approach.",
    sections: [
      {
        h: "Oil on an oily scalp",
        p: ["An oily scalp already makes plenty of sebum. Adding oil at the roots can leave hair flat and make buildup worse. Put oil on dry ends and mid-lengths instead, and keep it away from the first few centimetres near the scalp."],
      },
      {
        h: "Wash routine",
        p: ["Wash with a gentle shampoo every one or two days in hot weather. Massage the scalp with your fingertips, rinse well and condition only the lengths."],
      },
    ],
    faqs: [
      { q: "Can I oil my hair if my scalp is oily?", a: "Yes, on the lengths and ends. Avoid the roots and wash it out after an hour or two." },
      { q: "Which hair oil is best for an oily scalp?", a: "Light oils such as jojoba, argan and almond are common choices because they spread thinly." },
      { q: "Does oiling make an oily scalp worse?", a: "Heavy oil at the roots can. Keep it to the lengths, use a small amount and shampoo thoroughly." },
    ],
  },
  {
    slug: "hair-oil-for-winter-dry-scalp",
    kind: "concern",
    label: "Hair oil for winter dry scalp",
    title: "Hair Oil for Winter and Dry Scalp in Pakistan | Cold Weather Tips",
    h1: "Hair oil for winter and dry scalp",
    description: "Dry, tight scalp and flyaway hair in a Pakistani winter? How to use hair oil in cold, dry weather, how often to oil and wash, and what to avoid.",
    quick: "Cold air, heaters and hot showers dry out the scalp and hair in winter. Warm a small amount of a richer oil such as coconut, almond or olive, massage the scalp for a few minutes, leave it for an hour, then wash with lukewarm water. Oil once or twice a week and use less if your scalp feels heavy.",
    sections: [
      {
        h: "Why winter dries hair out",
        p: ["Low humidity, room heaters and very hot water strip moisture from the scalp and make hair brittle. Static and flyaways increase, and an itchy, flaky scalp is common."],
      },
      {
        h: "A simple winter routine",
        p: ["Oil once or twice a week, wash with lukewarm water, use a conditioner on the lengths and let hair air dry when you can. Dry flakes that do not improve may be dandruff or a skin condition and are worth showing to a doctor."],
      },
    ],
    faqs: [
      { q: "How often should I oil my hair in winter?", a: "Once or twice a week is enough for most people, with a gentle scalp massage." },
      { q: "Should I oil my hair before washing in winter?", a: "Yes. Oil an hour before washing to reduce dryness from shampooing, then wash with lukewarm water." },
      { q: "Why is my scalp flaky in winter?", a: "Dry air can cause dry flakes. If flakes are oily, yellowish or very itchy it may be dandruff, which needs a different treatment." },
    ],
  },
  ...MORE_GUIDES,
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const concernGuides = () => GUIDES.filter((g) => g.kind === "concern");
export const cityGuides = () => GUIDES.filter((g) => g.kind === "city");

// Guides to link to from a given page: others of the same kind first, then the other kind.
export function relatedGuides(slug: string, limit = 8) {
  const g = getGuide(slug);
  const rest = GUIDES.filter((x) => x.slug !== slug);
  const same = rest.filter((x) => g && x.kind === g.kind);
  const other = rest.filter((x) => !g || x.kind !== g.kind);
  return [...same, ...other].slice(0, limit);
}
