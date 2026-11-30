// Generates the static, search-engine-friendly blog pages from tools/posts.mjs.
// Usage:  SITE_URL=https://yourdomain.com node tools/build-blog.mjs
// Output: blog/*.html, blog/index.html, blog/posts.json, blog/feed.xml, sitemap.xml, robots.txt
import fs from "node:fs";
import { posts } from "./posts.mjs";

const clinic = JSON.parse(fs.readFileSync("clinic.json", "utf8"));
// No domain needed: uses SITE_URL if set, otherwise the address Netlify gives the site (URL), otherwise stays relative.
const SITE = (process.env.SITE_URL || process.env.URL || "").replace(/\/$/, "");
const fill = (s) => s.replaceAll("{clinic}", clinic.clinicName).replaceAll("{doctor}", clinic.doctorName).replaceAll("{city}", clinic.city || "Your City");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const niceDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

fs.mkdirSync("blog", { recursive: true });

const FAVICON = `<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%E2%9C%A8%3C/text%3E%3C/svg%3E" />`;

const header = `
  <header class="nav">
    <a href="/" class="logo">✨ <span>${esc(clinic.clinicName)}</span></a>
    <nav class="links">
      <a href="/#concerns">Skin concerns</a>
      <a href="/#treatments">Treatments</a>
      <a href="/blog/">Blog</a>
      <a href="/#book" class="btn small">Book now</a>
    </nav>
  </header>`;

const footer = `
  <footer class="footer"><div class="wrap">
    <div class="foot-inner"><div><strong>${esc(clinic.clinicName)}</strong><br /><small>${esc(clinic.address)}</small></div>
    <div><a href="/">Home</a> · <a href="/blog/">Blog</a> · <a href="https://wa.me/${clinic.whatsapp}" rel="noopener">WhatsApp ${esc(clinic.whatsappDisplay)}</a></div></div>
    <p class="disclaimer">This article is for general information and is not medical advice or a diagnosis. Please consult a doctor for your own skin or hair problem. Results vary from person to person.</p>
  </div></footer>`;

function page({ title, description, canonical, body, jsonld, ogType = "article" }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${SITE ? `<link rel="canonical" href="${canonical}" />` : ""}
  <meta name="theme-color" content="#0f9d8a" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  ${SITE ? `<meta property="og:url" content="${canonical}" />` : ""}
  <meta name="twitter:card" content="summary" />
  ${FAVICON}
  <link rel="stylesheet" href="/style.css" />
  <link rel="alternate" type="application/rss+xml" title="Skin care blog" href="/blog/feed.xml" />
  ${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n  ")}
</head>
<body>${header}
${body}
${footer}
</body>
</html>
`;
}

const published = [...posts].sort((a, b) => b.date.localeCompare(a.date)).map((p) => ({
  ...p, title: fill(p.title), description: fill(p.description), body: fill(p.body), faqs: p.faqs.map(([q, a]) => [fill(q), fill(a)])
}));

for (const p of published) {
  const url = `${SITE}/blog/${p.slug}.html`;
  const related = published.filter((x) => x.slug !== p.slug).slice(0, 3)
    .map((x) => `<a class="card" href="/blog/${x.slug}.html"><span class="tag">${esc(x.tag)}</span><h3>${esc(x.title)}</h3></a>`).join("");
  const faqHtml = p.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");

  const body = `
  <main><article class="article">
    <div class="crumbs"><a href="/">Home</a> › <a href="/blog/">Blog</a> › ${esc(p.tag)}</div>
    <h1>${esc(p.title)}</h1>
    <p class="byline">By ${esc(clinic.doctorName)} · ${niceDate(p.date)} · ${p.readMins} min read</p>
    ${p.body}
    <section class="faq"><h2>Frequently asked questions</h2>${faqHtml}</section>
    <div class="cta-box">
      <h2>Worried about your skin or hair?</h2>
      <p>Pick a live time slot. The doctor is notified instantly.</p>
      <a class="btn" href="/#book">Book an appointment</a>
    </div>
    <h2>Keep reading</h2>
    <div class="related">${related}</div>
  </article></main>`;

  const jsonld = [
    {
      "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description,
      datePublished: p.date, dateModified: p.date, mainEntityOfPage: url,
      author: { "@type": "Person", name: clinic.doctorName },
      publisher: { "@type": "Organization", name: clinic.clinicName }
    },
    {
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: p.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: "Blog", item: SITE + "/blog/" },
        { "@type": "ListItem", position: 3, name: p.title, item: url }
      ]
    }
  ];
  fs.writeFileSync(`blog/${p.slug}.html`, page({ title: `${p.title} | ${clinic.clinicName}`, description: p.description, canonical: url, body, jsonld }));
}

// Blog index
const cards = published.map((p) => `<a class="card" href="/blog/${p.slug}.html"><span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="meta">${niceDate(p.date)} · ${p.readMins} min read</div></a>`).join("\n");
fs.writeFileSync("blog/index.html", page({
  title: `Skin & Hair Care Blog | ${clinic.clinicName}`,
  description: `Dermatologist-written guides on acne, pigmentation, hair fall and daily skin care, plus how to choose the best skin clinic in ${clinic.city || "your city"}.`,
  canonical: `${SITE}/blog/`, ogType: "website",
  jsonld: [{ "@context": "https://schema.org", "@type": "Blog", name: `${clinic.clinicName} Blog`, url: `${SITE}/blog/` }],
  body: `<main class="section"><div class="wrap"><h1 class="center-text" style="font-size:clamp(2rem,5vw,3rem)">Skin &amp; hair care blog</h1><p class="sub">Honest, simple advice from ${esc(clinic.doctorName)}.</p><div class="grid">${cards}</div></div></main>`
}));

// Data for homepage cards, RSS, sitemap, robots
fs.writeFileSync("blog/posts.json", JSON.stringify(published.map(({ slug, tag, title, description, readMins, date }) => ({ slug, tag, title, description, readMins, date }))));
const rssItems = published.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/blog/${p.slug}.html</link><guid>${SITE}/blog/${p.slug}.html</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join("");
fs.writeFileSync("blog/feed.xml", `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(clinic.clinicName)} Blog</title><link>${SITE}/blog/</link><description>Skin and hair care advice</description>${rssItems}</channel></rss>`);

const urls = [["/", "1.0", published[0].date], ["/blog/", "0.8", published[0].date], ...published.map((p) => [`/blog/${p.slug}.html`, "0.7", p.date])];
if (SITE) fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr, d]) => `  <url><loc>${SITE}${u}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nDisallow: /.netlify/\n${SITE ? `\nSitemap: ${SITE}/sitemap.xml\n` : ""}`);

console.log(`Built ${published.length} posts for ${SITE || "(no domain set)"}`);
