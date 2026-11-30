// Blog content. Placeholders {clinic}, {doctor}, {city} are filled from clinic.json by build-blog.mjs.
// To add an article: append an object here and run `npm run blog` (node tools/build-blog.mjs).

export const posts = [
  {
    slug: "best-skin-care-clinic-near-me",
    tag: "Choosing a clinic",
    date: "2026-11-20",
    readMins: 5,
    title: "How to Choose the Best Skin Care Clinic Near Me in {city}",
    description: "Searching for the best skin care clinic near you? Use this 8-point checklist to pick a qualified dermatologist in {city} and avoid common mistakes.",
    body: `
<p>Typing <strong>"best skin care clinic near me"</strong> into Google gives you dozens of results, and almost every clinic claims to be the best. Skin and hair problems affect confidence and health, so the choice matters. Here is a simple checklist you can use to compare clinics in {city}.</p>

<h2>1. Check that the doctor is a qualified dermatologist</h2>
<p>Look for an MD or DNB in Dermatology, Venereology and Leprosy (or an equivalent recognised qualification) and a valid state medical council registration. A beauty parlour or a salon is not a medical clinic, even if it offers "skin treatments".</p>

<h2>2. Look for a proper consultation first</h2>
<p>A good clinic examines your skin, asks about your history, medicines, family history and routine, and only then suggests a plan. Be careful of any place that recommends an expensive package before the doctor has seen you.</p>

<h2>3. Ask what is treated and how</h2>
<p>A clinic that treats acne, pigmentation, eczema, hair fall, fungal infections and scars should explain the options in plain words, including the benefits, the side effects and how long results usually take.</p>

<h2>4. Be wary of "guaranteed results"</h2>
<p>Skin responds differently in every person. Honest clinics talk about realistic improvement, not 100% guarantees or "overnight" cures.</p>

<h2>5. Check hygiene and safety</h2>
<p>Clean rooms, single-use needles and blades, sterilised equipment and doctor-supervised procedures (peels, lasers) are non-negotiable.</p>

<h2>6. Read recent, genuine reviews</h2>
<p>Read reviews from the last few months. Look for comments about how the doctor listened, whether the plan was explained and how follow-up was handled, not only before-and-after claims.</p>

<h2>7. Make booking easy</h2>
<p>A modern clinic lets you see live time slots and book in seconds, with no long phone queues. At {clinic}, you pick a slot online and the doctor is alerted instantly.</p>

<h2>8. Ask about follow-up</h2>
<p>Most skin conditions need review visits. Ask how follow-ups work, what they cost, and whether you can contact the clinic with questions.</p>

<div class="callout"><strong>Quick tip:</strong> Take photos of your skin concern now. Showing how it looked at the start helps your doctor judge your progress at follow-up visits.</div>
`,
    faqs: [
      ["How do I find a good dermatologist near me?", "Check their qualification and registration, read recent genuine reviews, and see whether they offer a proper consultation and explain the treatment plan before starting anything."],
      ["When should I see a skin specialist instead of using home remedies?", "See a dermatologist if a problem lasts more than a few weeks, keeps coming back, is spreading, is painful, leaves marks or scars, or if over-the-counter products are not helping."],
      ["How much does a dermatology consultation cost?", "Fees vary by clinic and city. Ask the clinic before you visit. {clinic} will tell you the consultation fee when confirming your slot."]
    ]
  },
  {
    slug: "acne-treatment-what-dermatologists-recommend",
    tag: "Acne",
    date: "2026-11-18",
    readMins: 5,
    title: "Acne Treatment: What Dermatologists Actually Recommend",
    description: "Pimples that keep coming back? Learn what causes acne, which habits make it worse and when to see a dermatologist for proper acne treatment.",
    body: `
<p>Acne is one of the most common skin conditions in teenagers and adults. It is caused by a mix of excess oil, blocked pores, bacteria, hormones and inflammation. It is <strong>not</strong> caused by being "dirty", and scrubbing harder does not fix it.</p>

<h2>Common triggers</h2>
<ul>
  <li>Hormonal changes (puberty, periods, PCOS)</li>
  <li>Heavy, oily or comedogenic cosmetics and hair oils</li>
  <li>Some medicines, including certain steroid creams</li>
  <li>Stress and poor sleep</li>
  <li>For some people, high-sugar or high-glycaemic diets and certain dairy</li>
</ul>

<h2>Habits that make acne worse</h2>
<ul>
  <li>Picking or squeezing pimples, which increases marks and scarring</li>
  <li>Washing the face many times a day with harsh soaps</li>
  <li>Using strong "fairness" or steroid-containing creams without a prescription</li>
  <li>Changing products every week, so skin never settles</li>
</ul>

<h2>What a dermatologist may suggest</h2>
<p>Treatment depends on the type and severity. Your doctor may prescribe topical medicines such as retinoids, benzoyl peroxide or antibiotic gels, oral medicines for moderate to severe acne, or procedures such as chemical peels for marks. Strong prescription-only medicines should only be used under a doctor's supervision.</p>

<h2>A gentle routine to start with</h2>
<ol>
  <li>Wash twice a day with a mild, non-soap cleanser.</li>
  <li>Use an oil-free or non-comedogenic moisturiser, even if your skin is oily.</li>
  <li>Use a broad-spectrum sunscreen (SPF 30 or above) every morning.</li>
  <li>Be patient: most acne treatments need 6 to 12 weeks to show their effect.</li>
</ol>

<div class="callout"><strong>See a doctor early.</strong> Early treatment of acne lowers the chance of permanent scars. Painful cysts, acne that leaves dark marks or scars, or acne that affects your mood are all good reasons to book a consultation.</div>
`,
    faqs: [
      ["Can acne be cured permanently?", "Acne can usually be controlled very well, and many people stay clear after treatment. Some people need maintenance because hormones and skin type can cause relapses. Your dermatologist will explain what is realistic for you."],
      ["How long does acne treatment take to work?", "Most treatments need 6 to 12 weeks before the improvement is clear. Early in treatment the skin can look a little worse or dry before it gets better."],
      ["Does toothpaste on pimples work?", "No. Toothpaste can burn and irritate the skin and leave dark marks. Use medicines advised by your doctor."]
    ]
  },
  {
    slug: "pigmentation-dark-spots-causes-and-treatment",
    tag: "Pigmentation",
    date: "2026-11-15",
    readMins: 5,
    title: "Pigmentation and Dark Spots: Causes, Treatment and Prevention",
    description: "Dark spots, melasma and uneven skin tone explained. Understand the causes of pigmentation and the treatments dermatologists use, plus daily prevention tips.",
    body: `
<p>Pigmentation means areas of skin that look darker than the surrounding skin. It is very common in Indian skin because we have more active pigment cells (melanocytes), which react strongly to sun, inflammation and hormones.</p>

<h2>Common types of pigmentation</h2>
<ul>
  <li><strong>Post-acne marks</strong> (post-inflammatory hyperpigmentation): dark spots left after pimples or rashes.</li>
  <li><strong>Melasma</strong>: brown or grey patches, often on the cheeks, forehead and upper lip. Linked to hormones, sun and sometimes pregnancy or contraceptives.</li>
  <li><strong>Sun spots</strong> (lentigines): flat brown spots from years of sun exposure.</li>
  <li><strong>Dark under-eye circles</strong>: can be due to pigment, genetics, thin skin, allergies or lack of sleep.</li>
</ul>

<h2>Why sunscreen is the first treatment</h2>
<p>Sunlight and even visible light from the sun make pigmentation darker and bring it back after treatment. Daily sunscreen with SPF 30 or higher, reapplied every 2 to 3 hours outdoors, plus a hat or umbrella, is the foundation of every pigmentation plan.</p>

<h2>Treatments your dermatologist may use</h2>
<ul>
  <li>Prescription creams that reduce pigment production</li>
  <li>Medical-grade chemical peels, chosen carefully for your skin type</li>
  <li>Laser or light-based treatments in selected cases, after a consultation</li>
  <li>Treating the cause, such as acne, a hormonal problem or a trigger product</li>
</ul>

<h2>What to avoid</h2>
<ul>
  <li>Strong skin-lightening creams bought without a prescription, especially those containing steroids or mercury</li>
  <li>Harsh scrubbing or DIY lemon and baking soda treatments that burn the skin</li>
  <li>Skipping sunscreen on cloudy days or when indoors near windows</li>
</ul>

<div class="callout"><strong>Important:</strong> A dark patch that is growing, changing shape or colour, bleeding or looks uneven should be examined by a dermatologist promptly.</div>
`,
    faqs: [
      ["Can pigmentation go away completely?", "Many types fade significantly with the right treatment and strict sun protection. Melasma in particular tends to come back, so ongoing care is usually needed."],
      ["Are fairness creams safe for pigmentation?", "Many unregulated products contain steroids or other harmful ingredients that can thin the skin and worsen pigmentation. Use only medicines advised by your doctor."],
      ["How long does it take to see results?", "Usually 6 to 12 weeks of consistent treatment, depending on the type and depth of pigmentation."]
    ]
  },
  {
    slug: "hair-fall-causes-and-when-to-see-a-dermatologist",
    tag: "Hair care",
    date: "2026-11-12",
    readMins: 5,
    title: "Hair Fall: Common Causes and When to See a Dermatologist",
    description: "Losing more hair than usual? Learn the common causes of hair fall, what is normal, and when it is time to consult a dermatologist or trichologist.",
    body: `
<p>Losing 50 to 100 hairs a day is normal. If you notice a thinner ponytail, a widening parting, hair on your pillow or in the drain every day, or bald patches, it is worth finding out why.</p>

<h2>Common causes of hair fall</h2>
<ul>
  <li><strong>Telogen effluvium:</strong> sudden shedding 2 to 3 months after a trigger such as fever, surgery, childbirth, crash dieting or major stress.</li>
  <li><strong>Nutritional gaps:</strong> low iron, vitamin D, B12 or protein.</li>
  <li><strong>Hormonal conditions:</strong> thyroid problems and PCOS.</li>
  <li><strong>Genetic (pattern) hair loss:</strong> gradual thinning in men and women.</li>
  <li><strong>Scalp problems:</strong> dandruff, fungal infection, psoriasis.</li>
  <li><strong>Alopecia areata:</strong> round, smooth bald patches caused by an immune reaction.</li>
  <li><strong>Hair treatments:</strong> tight hairstyles, heat styling and chemical colouring or straightening.</li>
</ul>

<h2>Simple things that help</h2>
<ol>
  <li>Eat enough protein and a balanced diet. Avoid crash diets.</li>
  <li>Be gentle: avoid tight hairstyles and combing wet hair roughly.</li>
  <li>Wash the scalp regularly with a suitable shampoo. Treat dandruff early.</li>
  <li>Do not self-start supplements or hair-growth medicines without knowing the cause.</li>
</ol>

<h2>When to see a dermatologist</h2>
<ul>
  <li>Hair fall lasting more than 2 to 3 months</li>
  <li>Bald patches, scalp redness, scaling, pain or itching</li>
  <li>Hair loss along with tiredness, weight change or irregular periods</li>
  <li>Thinning that is clearly progressing</li>
</ul>
<p>Your doctor may examine your scalp, ask about your history and, if needed, suggest blood tests. Treatment is planned for the actual cause, and early treatment gives better results.</p>
`,
    faqs: [
      ["Is hair fall after fever or delivery normal?", "Yes, shedding 2 to 3 months after fever, childbirth or major stress is common and often settles in a few months. See a doctor if it continues."],
      ["Do hair oils stop hair fall?", "Oiling can make hair feel softer, but it does not treat most causes of hair fall. Finding the cause matters more."],
      ["Can hair loss be reversed?", "Many types, especially shedding due to a temporary trigger, recover well. Genetic hair loss can often be slowed or improved with treatment, and starting early helps."]
    ]
  },
  {
    slug: "daily-skin-care-routine-for-indian-skin",
    tag: "Skin care tips",
    date: "2026-11-08",
    readMins: 4,
    title: "A Simple Daily Skin Care Routine for Indian Skin",
    description: "A dermatologist-style morning and night skin care routine for Indian skin: cleanse, moisturise, protect. Easy steps with no expensive products needed.",
    body: `
<p>You do not need a 10-step routine or expensive products to have healthy skin. A good routine is simple, gentle and something you can follow every day.</p>

<h2>Morning routine</h2>
<ol>
  <li><strong>Cleanse:</strong> use a mild face wash suited to your skin type. Oily skin can use a gel cleanser, dry skin a creamy one.</li>
  <li><strong>Moisturise:</strong> even oily skin needs hydration. Choose a light, oil-free gel if you are acne-prone.</li>
  <li><strong>Sunscreen:</strong> broad-spectrum SPF 30 or above, applied generously (about two finger-lengths for the face and neck). Reapply every 2 to 3 hours if you are outdoors.</li>
</ol>

<h2>Night routine</h2>
<ol>
  <li><strong>Cleanse</strong> to remove sunscreen, dust and makeup.</li>
  <li><strong>Treat</strong> (only if advised): this is where a doctor-prescribed cream for acne or pigmentation fits.</li>
  <li><strong>Moisturise</strong> to support your skin barrier overnight.</li>
</ol>

<h2>Weekly and lifestyle basics</h2>
<ul>
  <li>Change pillowcases and wipe your phone screen regularly.</li>
  <li>Drink enough water, sleep 7 to 8 hours and manage stress.</li>
  <li>Do not pop pimples or use strong scrubs more than once a week.</li>
  <li>Introduce one new product at a time and give it a few weeks.</li>
</ul>

<div class="callout"><strong>Patch test first.</strong> Apply a new product on a small area behind the ear or on the inner forearm for 24 hours before using it on the face.</div>

<p>If your skin is burning, stinging, very itchy or breaking out despite a gentle routine, stop new products and see a dermatologist. Personal advice always works better than generic tips.</p>
`,
    faqs: [
      ["Do I need sunscreen if I stay indoors?", "UVA rays can pass through windows, so if you sit near a window or go out at all, sunscreen is helpful. Use it every morning as a habit."],
      ["Should oily skin use a moisturiser?", "Yes. Skipping moisturiser can make skin produce even more oil. Choose a light, oil-free gel formula."],
      ["How do I know my skin type?", "Wash your face and wait 30 minutes with no products. Shiny all over suggests oily skin, tight and flaky suggests dry skin, and shiny only in the centre suggests combination skin. A dermatologist can confirm."]
    ]
  }
];
