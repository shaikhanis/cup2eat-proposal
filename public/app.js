import "./calendar.js";
import { openMenu, ribbon } from "./motion.js";
import { attachRail, makeCard } from "./collection.js";
import { buildJourney } from "./enquiry.js";
import "./controls.js";
import { mountFinder } from "./finder.js";
import { today } from "./validation.js";
import { monthly } from "./math.js";
const $ = (s) => document.querySelector(s);
const main = $("main"),
  dialog = $("dialog");
const local = location.hostname === "127.0.0.1";
$("#owner").hidden = !local;
let products = [],
  bag = [],
  key = "";
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const btn = (a, t, c = "") =>
  `<button class="${c}" data-action="${a}">${t}</button>`;
const link = (a, t) => `<a class=btn href="#${a}">${t} ↗</a>`;
const photo =
  '<img loading=lazy width=1254 height=1254 src="cup.webp" alt="Chocolate rim biscuit cup concept">';
const choices = (label, list) =>
  `<label>${label}<select name="${label}">${list.map((x) => `<option>${esc(x)}</option>`).join("")}</select></label>`;
const field = (n, type = "text", v = "", attrs = "required") =>
  `<label>${n}<input name="${n}" type="${type}" value="${esc(v)}" maxlength=${n.toLowerCase() === "phone" ? 10 : n === "PIN" ? 6 : 100} ${attrs}></label>`;
const num = (n, v, min = 1) =>
  field(n, "number", v, "required min=" + min + " max=999999");
const cities = ["Delhi", "Noida", "Ghaziabad", "Gurugram", "Faridabad"];
const flavour = () =>
  choices(
    "Product",
    products.map((x) => x.name),
  );
const proof = (path, title) =>
  `<p><a href="https://www.instagram.com/cup2eat/${path}/">${title} ↗</a></p>`;
const faq = `<h2>FAQs</h2>${Object.entries({
  "What does a cup cost?":
    "Request a quote with your quantity and delivery PIN for current rates and minimums.",
  "Can I serve hot chai?":
    "Confirm suitable temperature, serving time and capacity with the team before use.",
  "What about allergens and packaging?":
    "Ask for the current ingredient list, allergen declaration, seal, batch and best-before details before serving.",
  "When will my box arrive?":
    "Delivery depends on availability and PIN. Confirm dispatch before planning an event.",
})
  .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
  .join("")}`;
const contact = () =>
  `<h2>Talk to Cup2Eat</h2><a href="tel:+${settings.phone}">+${settings.phone}</a><p><a href="https://maps.google.com/?q=${encodeURIComponent(settings.address)}">${esc(settings.address)} ↗</a></p>${btn("draft", "Draft WhatsApp message")}${proof("", "@cup2eat")}`;
const partner = `<h2>CHOCOP × Delhi NCR</h2><p>Cup2Eat announced exclusive marketing and distribution for CHOCOP across Delhi NCR. Confirm partner stock and delivery separately.</p>${choices("Territory", cities)}${btn("partner", "Check availability")}${proof("p/DhhapuqBt1R", "Partnership announcement")}`;
const about = () =>
  `<h2>Eat your drink.</h2><p>${esc(settings.story)}</p>${proof("p/DdwPouREty8", "Catalogue")}${proof("p/DdwYDEWkkAO", "Events & certificates")}${proof("reel/DhhXdfkhfeU", "Chocolate coating")}${proof("reel/DhiGX5GBQcb", "Brand reel")}${proof("p/DhcaqO1ycue", "Dispatch")}`;
const bulk = `<h2>Serving a crowd?</h2><p>Plan a chai counter at a wedding, pair espresso with dessert in your café or ask about distribution.</p>${btn("quote", "Wholesale quote")} ${link("calc", "Café calculator")}`;
const home =
  () => `<div class=hero><div><small>✦ &nbsp; Edible biscuit cups</small><h1>${settings.title === "Beyond the last sip." ? "Beyond the<br><span>last sip.</span>" : esc(settings.title)}</h1><p>${esc(settings.introduction)}</p><a class="btn primary" href="#cups">Explore cups &nbsp; ↓</a> &nbsp; ${btn("quote", "Wholesale quote ↗", "outline")}</div><figure>${photo.replace("loading=lazy", "fetchpriority=high")}<figcaption>Concept illustration</figcaption></figure></div>
<div class=strip>✦ Pour ✦ Sip ✦ Crunch ✦ Repeat ✦</div>
<section id=finder aria-label="Flavour finder" aria-roledescription="carousel"></section><section class=item>${bulk}</section><section>${partner}</section><section>${about()}</section><section>${faq}</section><section>${contact()}</section>`;
let catalogObserver;
function catalog() {
  catalogObserver?.disconnect();
  const items = products.filter(
    (x) =>
      x.name.toLowerCase().includes($("#search").value.toLowerCase()) &&
      (!$("#category").selectedIndex ||
        ($("#category").selectedIndex === 1 ? x.id < 3 : x.id >= 3)),
  );
  $("#count").textContent =
    items.length === 1 ? "1 matching cup" : items.length + " cups";
  const track = $("#items");
  const old = track.closest(".sliderShell");
  if (old) old.replaceWith(track);
  track.innerHTML =
    items.map(card).join("") ||
    "<p>No matches. Try a different flavour or category.</p>";
  if (items.length) catalogObserver = attachRail(track, true);
}
function facts(x) {
  return (
    "<p>" +
    [
      x.price ? "₹" + esc(x.price) : "Price on request",
      esc(x.pack) || "Pack pending",
      x.stock === ""
        ? "Check stock"
        : Number(x.stock)
          ? esc(x.stock) + " available"
          : "Out of stock",
    ].join(" · ") +
    "</p>"
  );
}
function render() {
  dialog.close();
  $("nav").classList.remove("open");
  const [page, id] = (
    location.hash.slice(1) ||
    location.pathname
      .split("/")
      .pop()
      .replace(".html", "")
      .replace("cup-", "cup/")
  ).split("/");
  const item = products[id];
  const pages = {
    about: about(),
    contact: contact(),
    faq,
    partner,
    bulk: bulk + btn("sample", "Request sample"),
    cups: `<small>Shop by flavour</small><h2>Find your cup</h2><div class="filterRow">${field("Search", "search", "", 'id=search placeholder="Flavour name"')}${choices("Category", ["All", "Classic", "Speciality"]).replace("<select", "<select id=category")}</div><div class=grid id=items></div>${btn("sample", "Build sample box")}`,
    calc: `<h2>Café profit calculator</h2>Illustrative inputs · ₹ per serving<form id=math class=grid>${["Current cup", "Edible cup", "Price uplift", "Daily servings", "Operating days"].map((n, i) => field(n, "number", "", "required min=0 step=" + (i < 3 ? "0.01" : "1") + (i === 4 ? " max=31" : ""))).join("")}</form>Monthly incremental gross profit = (uplift + current cost − edible cost) × servings × days<h3 id=result>Enter assumptions</h3>Before other costs. Results vary.`,
    owner: local
      ? "<h2>Owner workspace</h2><form id=login>" +
        field("Access key", "password") +
        "<button>Unlock</button></form>"
      : "",
  };
  if (page === "cup" && item)
    pages.cup = `<a href="cups.html">← All cups</a><div class=grid><div><div class="art art${item.id}"><div class=cookie></div></div>Concept illustration</div><div><h2>${item.name}</h2><p>${esc(item.description || pairings[item.id])}</p>${facts(item)}Confirm ingredients, allergens, capacity and serving instructions before use.<form id=add>${flavour()}${choices("Pack", [item.pack || "Confirm size", "Custom mix"])}${step()}<button>Add to bag</button></form>${btn("sample", "Request sample")}</div></div>`;
  pages.saved =
    "<h2>Saved cups</h2><div class=grid>" +
    products
      .filter((x) => saved.includes(x.id))
      .map(card)
      .join("") +
    "</div>" +
    (saved.length ? "" : link("cups", "Find a favourite"));
  if (page === "cup" && item)
    pages.cup +=
      "<h3>More to explore</h3><div class=counter>" +
      products
        .filter((x) => x.id !== item.id)
        .map(card)
        .join("") +
      "</div>";
  if (!local && page === "owner")
    pages.owner =
      "<h2>Owner workspace</h2><p>Use the private server to manage the catalogue and enquiries.</p>" +
      link("cups", "Back to shop");
  document.title =
    (item?.name ||
      {
        index: "Eat your drink",
        calc: "Café calculator",
        about: "Our story",
        partner: "Distribution",
        bulk: "Wholesale",
        cups: "Shop cups",
      }[page] ||
      page ||
      "Eat your drink") + " | Cup2Eat";
  main.innerHTML = pages[page]
    ? "<section>" + pages[page] + "</section>"
    : home();
  decorate(page);
  for (const track of main.querySelectorAll(".counter,.grid:has(.productCard)"))
    attachRail(track);
  if ($("#items")) catalog();

  if ($("#add")) $("#add select").selectedIndex = Number(id);
  ribbon();
  if ($("#finder")) mountFinder($("#finder"), products, esc);
  if (page === "owner" && key) admin().catch(error);
  scrollTo({ top: 0, behavior: "instant" });
}
const step = () =>
  "<div class=row>" +
  btn("minus", "−", "outline") +
  num("Quantity", 1) +
  btn("plus", "+", "outline") +
  "</div>";
function modal(html) {
  if (!dialog.open) document.querySelector("nav").classList.remove("open");
  $("article").innerHTML = html;
  dialog.removeAttribute("aria-labelledby");
  dialog.showModal();
  dialog.scrollTop = 0;
}
const summary = () =>
  bag.map((x) => products[x.id].name + " × " + x.qty + " " + x.pack).join(", ");
function basket() {
  localStorage.setItem(
    "cup-bag",
    JSON.stringify(bag.map(({ id, qty, pack }) => ({ id, qty, pack }))),
  );
  $(".bag b").textContent = bag.reduce((n, x) => n + x.qty, 0);
  modal(
    "<h3>Enquiry bag</h3>" +
      bag
        .map(
          (x, i) =>
            "<div class=line><h4>" +
            esc(products[x.id].name) +
            "</h4>" +
            esc(x.pack) +
            "<div class=row>" +
            btn("decrease/" + i, "−", "outline") +
            x.qty +
            btn("increase/" + i, "+", "outline") +
            btn("remove/" + i, "Remove") +
            "</div></div>",
        )
        .join("") +
      (bag.length
        ? "<p>" +
          bag.reduce((n, item) => n + item.qty, 0) +
          " units · Final price on confirmation</p>" +
          btn("checkout", "Preview quote")
        : "Your bag is empty. " + link("cups", "Browse cups")),
  );
}

let request, record, reviewSheet;
function enquiry(kind) {
  request = crypto.randomUUID();
  modal(`<h3>${kind}</h3>Use fictional details only.<form id=lead>${kind === "Sample" ? products.map((x) => num(x.name, x.id ? 0 : 1, 0)).join("") : kind === "Wholesale" ? choices("Business", ["Café", "Restaurant", "Chai cart", "Catering", "Wedding", "Corporate", "Distributor", "College event", "Dessert parlour"]) + flavour() + num("Guests", 1) + num("Servings", 1) + "<p id=estimate>1 cup</p>" + field("Date", "date", "", "required min=" + today()) : esc(summary())}
 ${field("City", "text", "", "required autocomplete=address-level2")}${field("PIN", "text", "", 'required pattern="[1-9][0-9]{5}" inputmode=numeric')}${field("Name", "text", "", "required autocomplete=name")}${field("Phone", "tel", "", 'required pattern="[6-9][0-9]{9}" inputmode=numeric autocomplete=tel-national placeholder="10 digits"')}${local ? "<label><input name=consent type=checkbox required> Save this demo enquiry on this device</label>" : ""}<button>Review ${kind}</button></form>`);
  $("#lead").dataset.kind = kind;
  const phone = $("#lead input[type=tel]");
  phone.closest("label").firstChild.textContent = "Mobile number";
  phone.insertAdjacentHTML("afterend", '<span class="digits">0 / 10</span>');
  phone.oninput = () => {
    $(".digits").textContent = phone.value.length + " / 10";
  };
  for (const input of document.querySelectorAll("#lead input[type=number]")) {
    if (!(input instanceof HTMLInputElement)) continue;
    const group = document.createElement("div");
    group.className = "stepper";
    input.after(group);
    group.append(input);
    for (const delta of [-1, 1]) {
      const button = document.createElement("button");
      button.type = "button";
      button.ariaLabel = (delta > 0 ? "Increase " : "Decrease ") + input.name;
      button.textContent = delta > 0 ? "+" : "−";
      button.onclick = (e) => {
        e.preventDefault();
        if (delta > 0) input.stepUp();
        else input.stepDown();
        input.dispatchEvent(new Event("input", { bubbles: true }));
      };
      if (delta < 0) group.prepend(button);
      else group.append(button);
    }
  }
  reviewSheet = buildJourney($("#lead"), kind, products, esc, bag);
}
function draft(message) {
  modal(
    "<h3>WhatsApp draft</h3><p>" +
      esc(message) +
      '</p><a class=btn href="https://wa.me/' +
      settings.phone +
      "?text=" +
      encodeURIComponent(message) +
      '">Open WhatsApp ↗</a>',
  );
}
async function api(path, data) {
  const res = await fetch("api/" + path, {
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    method: data ? "POST" : "GET",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw Error(String(res.status));
  return res.json();
}
function notice(msg) {
  $("output").textContent = msg;
  setTimeout(() => ($("output").textContent = ""), 3500);
}
function error() {
  (dialog.open ? $("article") : main).insertAdjacentHTML(
    "afterbegin",
    "<p role=alert>Request failed. Check access, connection and inputs.</p>",
  );
}
document.addEventListener("click", async (e) => {
  if (/** @type {any} */ (e.target).closest("a")) dialog.close();
  const button = /** @type {any} */ (e.target).closest("button[data-action]");
  if (!button) return;
  e.preventDefault();
  const [a, i] = button.dataset.action.split("/");
  switch (a) {
    case "menu":
      openMenu();
      break;
    case "close":
      dialog.close();
      break;
    case "saveCup":
      saved = saved.includes(+i)
        ? saved.filter((x) => x !== +i)
        : [...saved, +i];
      localStorage.setItem("cup-saved", JSON.stringify(saved));
      button.setAttribute("aria-pressed", String(saved.includes(+i)));
      button.textContent = saved.includes(+i) ? "♥ Saved" : "♡ Save";
      button.setAttribute(
        "aria-label",
        (saved.includes(+i) ? "Unsave " : "Save ") + products[i].name,
      );
      if (location.pathname.endsWith("saved.html")) render();
      break;
    case "increase":
    case "decrease":
      bag[i].qty = Math.min(
        999999,
        Math.max(1, bag[i].qty + (a === "increase" ? 1 : -1)),
      );
      basket();
      break;
    case "basket":
      basket();
      break;
    case "remove":
      bag.splice(Number(i), 1);
      basket();
      break;
    case "plus":
      $("#add input").stepUp();
      break;
    case "minus":
      $("#add input").stepDown();
      break;
    case "checkout":
      enquiry("Basket");
      break;
    case "sample":
      enquiry("Sample");
      break;
    case "quote":
      enquiry("Wholesale");
      break;
    case "partner":
      draft("Please confirm CHOCOP stock and delivery in " + $("select").value);
      break;
    case "draft":
      draft(
        "Please confirm pricing and availability for " +
          (record?.message || summary() || "a sample box in my city"),
      );
      break;
    case "save":
      button.disabled = true;
      try {
        const ref = await api("lead", record);
        modal(
          "<h3>Saved locally</h3>" +
            esc(ref) +
            "<p>" +
            btn("draft", "WhatsApp draft") +
            "</p>",
        );
      } catch {
        button.disabled = false;
        error();
      }
      break;
    case "publish":
      modal(
        "<h3>Publish to GitHub Pages?</h3><p>This publishes all saved website fields, product descriptions, pack sizes, prices and stock to the public preview repository. Only publish approved demo content.</p><form id=publish>" +
          field("Type PUBLISH", "text", "", "required pattern=PUBLISH") +
          "<button>Publish now</button></form>",
      );
      break;
    case "logout":
      key = "";
      records = [];
      tab = "Catalogue";
      dialog.close();
      render();
      break;
    case "repeat":
      bag = records.find((x) => x.id === i).items.slice();
      basket();
      break;
    case "csv":
      download();
      break;
  }
});
document.oninput = (e) => {
  if ($("#items") && [$("#search"), $("#category")].includes(e.target))
    catalog();
  const f = /** @type {any} */ (e.target).form;
  if (f?.id === "math") {
    const [a, b, c, d, n] = [...f.elements].map((x) => x.valueAsNumber);
    $("#result").textContent = f.matches(":valid")
      ? "₹" + monthly(a, b, c, d, n).toFixed(2)
      : "Enter valid assumptions";
  }
  if (f?.elements.Guests)
    $("#estimate").textContent =
      f.elements.Guests.value * f.elements.Servings.value + " cups";
};
document.onsubmit = async (e) => {
  if (e.target === $(".rail form")) return;
  e.preventDefault();
  const f = /** @type {any} */ (e.target),
    d = /** @type {Record<string,string>} */ (
      Object.fromEntries(new FormData(f))
    );
  if (Object.values(d).some((v) => !v.trim()) && f.id === "lead")
    return notice("Complete every field");
  try {
    if (f.id === "login") {
      key = d["Access key"];
      f.reset();
      await admin();
    }
    if (f.id === "publish") {
      f.querySelector("button").disabled = true;
      try {
        const revision = await api("publish", { confirm: d["Type PUBLISH"] });
        modal(
          "<h3>Preview pushed</h3>GitHub Pages will rebuild from " +
            esc(revision),
        );
      } catch {
        modal(
          "<h3>Publish failed</h3>Check ALLOW_PREVIEW_PUSH, Git credentials and network access. Your local edits are saved.",
        );
      }
    }
    if (f.id === "site") {
      settings = await api("store", { ...d, phone: "91" + d.phone });
      await admin();
      notice("Store updated");
    }
    if (f.dataset.edit) {
      await api("admin", { ...d, id: f.dataset.edit });
      products = await api("products");
      await admin();
      notice("Saved");
    }
    if (f.id === "add") {
      if (bag.length >= 100)
        return notice("Review your bag before adding more items.");
      bag.push({
        id: f.elements.Product.selectedIndex,
        qty: +d.Quantity,
        pack: d.Pack,
      });
      basket();
    }
    if (f.id === "lead") {
      const kind = f.dataset.kind;
      const items =
        kind === "Sample"
          ? products
              .map((x) => ({ id: x.id, qty: +d[x.name] }))
              .filter((x) => x.qty)
          : kind === "Basket"
            ? bag.slice()
            : [
                {
                  id: f.elements.Product.selectedIndex,
                  qty: Number(d.Guests) * Number(d.Servings),
                },
              ];
      if (
        !items.length ||
        items.length > 100 ||
        items.some(
          (x) => !Number.isInteger(x.qty) || x.qty < 1 || x.qty > 999999,
        )
      )
        return notice(
          "Choose 1–999999 cups per flavour, with up to 100 lines.",
        );
      const message =
        kind +
        " · " +
        items
          .map(
            (x) => products[x.id].name + " × " + x.qty + " " + (x.pack || ""),
          )
          .join(", ") +
        " · " +
        d.City +
        " " +
        d.PIN +
        " " +
        (d.Date || "");
      record = { ...d, id: request, items, message };
      reviewSheet(
        items,
        modal,
        '<div class="sendActions">' +
          (local
            ? btn("save", "Save locally")
            : "<small>Preview only · Nothing sent</small>") +
          btn("draft", "WhatsApp draft") +
          "</div>",
      );
    }
  } catch {
    error();
  }
};
let records = [];
async function admin() {
  records = await api("admin");
  const leads = records.filter((x) => typeof x.id === "string");
  main.innerHTML =
    "<section><h2>Owner workspace</h2>" +
    btn("logout", "Lock") +
    btn("csv", "Export CSV") +
    btn("publish", "Publish preview") +
    "<p>" +
    leads.length +
    " enquiries · " +
    leads.filter((x) => x.status === "Delivered").length +
    " delivered · ₹" +
    leads.reduce(
      (s, x) => s + (x.status === "Delivered" ? Number(x.sale) : 0),
      0,
    ) +
    " delivered sales</p><div class=grid>" +
    records
      .map(
        (x) =>
          `<form data-edit="${x.id}"><h3>${esc(x.name || x.Name)}</h3>${
            x.message
              ? esc([x.id, x.message, x.Phone, x.Business].join(" ")) +
                choices(
                  "status",
                  [
                    "New",
                    "Quoted",
                    "Ordered",
                    "Dispatched",
                    "Delivered",
                    "Follow-up",
                  ].map((s) => s),
                ).replace(
                  "<option>" + x.status,
                  "<option selected>" + x.status,
                ) +
                btn("repeat/" + x.id, "Reorder")
              : ""
          }${(x.message ? ["tracking", "notes", "sale"] : ["description", "price", "pack", "stock", "batch", "expiry", "notes"]).map((k) => field(k, k === "expiry" ? "date" : ["stock", "price", "sale"].includes(k) ? "number" : "text", x[k] ?? "", "min=0 step=" + (k === "stock" ? 1 : "0.01"))).join("")}<button>Save</button></form>`,
      )
      .join("") +
    "</div></section>";
  workspace();
}
function download() {
  const fields = [
    "id",
    "Name",
    "Phone",
    "message",
    "status",
    "tracking",
    "sale",
    "notes",
  ];
  const csv = [fields, ...records.map((x) => fields.map((k) => x[k] ?? ""))]
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^[\s=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "records.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
window.onhashchange = render;
window.onscroll = () => {
  if ($("figure") && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("figure").style.setProperty("--tilt", Math.min(scrollY / 18, 20) + "deg");
};
const pairings = [
  "A dark companion for a short espresso.",
  "Pair a vanilla biscuit with cold coffee.",
  "Try a fragrant chai pairing.",
  "Add a chocolate edge to a mocha.",
  "Spoon rabri into a kulhad for a wedding dessert.",
];
let settings,
  saved = [];
function card(x) {
  return makeCard(x, esc, saved, pairings[x.id]);
}
function decorate(page) {
  if (page === "cups") {
    $("#items").before(
      Object.assign(document.createElement("p"), {
        id: "count",
        role: "status",
      }),
    );
  }
  if (
    page === "contact" ||
    page === "about" ||
    page === "faq" ||
    page === "partner"
  ) {
    const info = document.createElement("div");
    info.className = "helpLinks";
    info.innerHTML =
      link("cups", "Shop cups") +
      " " +
      btn("sample", "Try a sample", "outline");
    $("main section").append(info);
  }
  if (page === "bulk") {
    $("main section").insertAdjacentHTML(
      "beforeend",
      "<div class=grid>" +
        [
          "Cafés|Estimate daily servings and compare cup costs.",
          "Celebrations|Plan dessert portions by guest count and date.",
          "Distributors|Discuss case sizes, supply and territories.",
        ]
          .map(
            (t) =>
              "<div class=item><h3>" +
              t.split("|")[0] +
              "</h3><p>" +
              t.split("|")[1] +
              "</p>" +
              link(t.startsWith("Caf") ? "calc" : "contact", "Explore") +
              "</div>",
          )
          .join("") +
        "</div>",
    );
  }
  $("aside").textContent =
    "Independent website proposal • " + settings.announcement;
  if ($("#finder")) {
    const strip = document.createElement("section");
    strip.className = "collection";
    strip.innerHTML =
      "<small>Shop by flavour</small><h2>The biscuit counter</h2><div class=counter>" +
      products.map(card).join("") +
      "</div>";
    $(".strip").after(strip);
  }
  if (["faq", "index", "home", ""].includes(page)) {
    const details = document.createElement("details");
    details.innerHTML =
      "<summary>" +
      esc(settings.question) +
      "</summary>" +
      esc(settings.answer);
    $("details")?.after(details);
  }
  if ($("#add")) {
    $("#add select").onchange = (e) =>
      (location.href = "cup-" + e.target.selectedIndex + ".html");
    $("#add").insertAdjacentHTML(
      "afterend",
      " " + link("cups", "Compare flavours"),
    );
  }
  if ($("#items"))
    $("#search").value = new URLSearchParams(location.search).get("q") || "";
  for (const a of document.querySelectorAll("header a,.rail a")) {
    if (
      new URL(a.getAttribute("href"), location.href).pathname ===
      location.pathname
    )
      a.setAttribute("aria-current", "page");
  }
}
function workspace() {
  const forms = /** @type {HTMLFormElement[]} */ (
    Array.from(document.querySelectorAll("form[data-edit]"))
  );
  $("aside").textContent =
    "Independent website proposal • " + settings.announcement;
  const panel = document.createElement("div");
  panel.className = "workspace";
  panel.innerHTML = `<div class=row>${["Catalogue", "Enquiries", "Website"].map((x) => btn("tab/" + x, x, "outline")).join("")}</div><form id=site><h3>Storefront editor</h3>Enter the 10-digit mobile number. We add +91 for calls and WhatsApp.${Object.entries(
    settings,
  )
    .map(([name, value]) =>
      field(
        name,
        "text",
        name === "phone" ? String(value).slice(-10) : value,
        name === "phone"
          ? 'required inputmode=numeric pattern="[6-9][0-9]{9}"'
          : "required",
      ),
    )
    .join(
      "",
    )}<button>Save website</button></form><div id=filters>${field("Find", "search", "", "id=find")}${choices("Stage", ["All", "New", "Quoted", "Ordered", "Dispatched", "Delivered", "Follow-up"])}</div><p id=matches></p>`;
  $(".grid").before(panel);
  function filter() {
    let count = 0;
    for (const form of forms) {
      const stage = form.querySelector("select");
      const status = $("#filters select").value;
      form.hidden = stage
        ? tab !== "Enquiries" || (status !== "All" && stage.value !== status)
        : tab !== "Catalogue";
      if (
        !form.hidden &&
        !form.textContent.toLowerCase().includes($("#find").value.toLowerCase())
      )
        form.hidden = true;
      if (!form.hidden) count++;
    }
    $("#matches").textContent = tab === "Website" ? "" : count + " results";
    $("#site").hidden = tab !== "Website";
    $("#filters").hidden = tab === "Website";
    $("#filters label:last-child").hidden = tab !== "Enquiries";
    for (const b of panel.querySelectorAll("button[data-action]"))
      b.setAttribute("aria-pressed", String(b.textContent === tab));
  }
  panel.oninput = filter;
  panel.onclick = (e) => {
    const action = /** @type {HTMLElement} */ (e.target).dataset.action;
    if (!action?.startsWith("tab/")) return;
    tab = action.split("/")[1];
    $("#find").value = "";
    filter();
  };
  filter();
}
let tab = "Catalogue";
function routeLinks() {
  for (const anchor of document.querySelectorAll('a[href^="#"]')) {
    const target = anchor.getAttribute("href").slice(1);
    anchor.setAttribute("href", target.replace("/", "-") + ".html");
  }
}
new MutationObserver(routeLinks).observe(document.body, {
  childList: true,
  subtree: true,
});
try {
  settings = local
    ? await api("store")
    : await (await fetch("store.json")).json();
  products = local
    ? await api("products")
    : await (await fetch("products.json")).json();
  bag = JSON.parse(localStorage.getItem("cup-bag") || "[]").filter(
    (x) => products[x.id] && Number.isInteger(x.qty),
  );
  saved = JSON.parse(localStorage.getItem("cup-saved") || "[]");
  $(".bag b").textContent = bag.reduce((n, x) => n + x.qty, 0);
  render();
} catch {
  error();
}
