const fs = require("fs");
const html = fs.readFileSync("layout.html", "utf8");
const products = JSON.parse(fs.readFileSync("public/products.json", "utf8"));
for (const slug of [
  "index",
  "cups",
  "saved",
  "bulk",
  "calc",
  "partner",
  "about",
  "contact",
  "faq",
  "owner",
  ...products.map((x) => "cup-" + x.id),
]) {
  const title = slug.startsWith("cup-") ? products[slug.slice(4)].name : slug;
  fs.writeFileSync(
    "public/" + slug + ".html",
    html.replace(
      /<title>.*?<\/title>/,
      "<title>Cup2Eat | " + title + "</title>",
    ),
  );
}
