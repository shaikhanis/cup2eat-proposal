const one = (parent, selector) => parent.querySelector(selector);
export function buildJourney(form, kind, products, escape, currentBag) {
  const sheet = form.closest("dialog");
  const article = form.parentElement;
  const reviewLines = (items) =>
    items
      .map(
        (x) =>
          "<li><div>" +
          escape(products[x.id].name) +
          "<small>" +
          escape(x.pack || "Pack to confirm") +
          "</small></div><b>× " +
          x.qty +
          "</b></li>",
      )
      .join("");
  const sample = kind === "Sample";
  const basket = kind === "Basket";
  const title = sample
    ? "Build a sample box"
    : basket
      ? "Review your bag"
      : "Plan a group order";
  const detail = sample
    ? "Mix the flavours you want to try."
    : basket
      ? "Check your quantities before requesting a price."
      : "Choose your event and estimate how many cups you need.";
  const names = ["Name", "Phone", "City", "PIN", "consent"];
  const fields = names
    .map((name) => form.elements.namedItem(name)?.closest("label"))
    .filter(Boolean);
  const contact = document.createElement("fieldset");
  contact.className = "contactStep";
  contact.append(...fields);
  const first = document.createElement("fieldset");
  first.className = "orderStep";
  const review = form.lastElementChild;
  first.append(...Array.from(form.childNodes).filter((n) => n !== review));
  if (basket) {
    const lines = currentBag;
    first.innerHTML = "<ul class=reviewLines>" + reviewLines(lines) + "</ul>";
  }
  if (sample) {
    for (const [i, row] of Array.from(
      first.querySelectorAll("label"),
    ).entries()) {
      const icon = document.createElement("div");
      icon.className = "mini art art" + i;
      icon.innerHTML = "<div class=cookie></div>";
      icon.setAttribute("aria-hidden", "true");
      row.prepend(icon);
    }
  }
  const heading = document.createElement("div");
  heading.className = "sheetHead";
  heading.innerHTML =
    "<div class=milestones><i></i><i></i><i></i></div><small></small><h3 id=sheetTitle></h3><p></p>";
  const total = document.createElement("div");
  total.className = "tally";
  total.setAttribute("role", "status");
  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Continue to details →";
  const back = document.createElement("button");
  back.type = "button";
  back.className = "previousStep";
  back.textContent = "← Change selection";
  review.textContent = "Review enquiry →";
  form.replaceChildren(first, contact, total, back, next, review);
  const phone = form.elements.namedItem("Phone");
  phone.setAttribute("placeholder", "10 digits");
  const city = form.elements.namedItem("City");
  city.placeholder = "e.g. Delhi";
  form.elements.namedItem("PIN").placeholder = "6 digits";
  const name = form.elements.namedItem("Name");
  name.placeholder = "Your full name";
  total.setAttribute("aria-live", "polite");
  if (sample) {
    for (const row of first.querySelectorAll("label")) {
      const input = row.querySelector("input");
      input.setAttribute("aria-label", input.name + " quantity");
      const output = document.createElement("div");
      output.className = "quantityLine";
      output.append(...row.childNodes);
      row.replaceWith(output);
    }
  }
  form.setAttribute("aria-labelledby", "sheetTitle");
  article.replaceChildren(heading, form);
  sheet.setAttribute("aria-labelledby", "sheetTitle");
  const quantities = /** @type {HTMLInputElement[]} */ (
    Array.from(first.querySelectorAll("input[type=number]"))
  );
  const count = () =>
    sample
      ? quantities.reduce((sum, x) => sum + x.valueAsNumber, 0)
      : quantities.reduce((n, x) => n * x.valueAsNumber, 1);
  function update() {
    const qty = count();
    const valid = Number.isInteger(qty) && qty > 0 && (sample || qty <= 999999);
    if (!basket) {
      total.textContent = valid
        ? qty.toLocaleString("en-IN") +
          (qty === 1 ? " cup" : " cups") +
          (sample ? " selected" : " estimated")
        : sample
          ? "Select at least one cup."
          : "Choose a total of 1 to 9,99,999 cups.";
      total.classList.toggle("bad", !valid);
    }
    return valid;
  }
  first.oninput = update;
  function showContact(active) {
    first.hidden = active;
    contact.disabled = contact.hidden = !active;
    next.hidden = active;
    review.hidden = back.hidden = !active;
    total.hidden = active || basket;
    heading.dataset.progress = active ? "2" : "1";
    one(heading, "small").textContent =
      (active ? "02" : "01") +
      " / 03   ·   " +
      (active ? "Delivery details" : "Your selection");
    one(heading, "h3").textContent = active ? "Where should it go?" : title;
    one(heading, "p").textContent = active
      ? "Demo only. Use fictional details to preview your enquiry."
      : detail;
    sheet.scrollTop = 0;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  function advance() {
    for (const input of quantities) input.setCustomValidity("");
    if (!form.reportValidity()) return;
    if (!update()) {
      quantities[0].focus();
      return;
    }
    showContact(true);
  }
  next.onclick = advance;
  first.onkeydown = (e) => {
    if (
      e.key === "Enter" &&
      e.target instanceof HTMLInputElement &&
      e.target.tagName === "INPUT"
    ) {
      e.preventDefault();
      advance();
    }
  };
  back.onclick = () => showContact(false);
  form.addEventListener("submit", (e) => {
    if (contact.disabled) {
      e.preventDefault();
      e.stopPropagation();
      advance();
    }
  });
  update();
  showContact(false);
  return function preview(items, showModal, actions) {
    const rows = reviewLines(items);
    const d = Object.fromEntries(new FormData(form));
    const headingText =
      "<div class=sheetHead data-progress=3><div class=milestones><i></i><i></i><i></i></div><small>03 / 03 · Review</small><h3 id=sheetTitle>Check your enquiry</h3></div>";
    const content = Array.from(article.children);
    showModal(
      headingText +
        "<ul class=reviewLines>" +
        rows +
        "</ul><div class=destination><strong>" +
        escape(d.Name) +
        "</strong> · " +
        escape(d.Phone) +
        "<br>" +
        escape(d.City) +
        " · " +
        escape(d.PIN) +
        (d.Date ? "<br>" + escape(d.Business) + " · " + escape(d.Date) : "") +
        "</div><p>Confirm pricing, delivery and allergens with Cup2Eat before ordering.</p><button type=button class=editRequest>← Edit details</button>" +
        actions,
    );
    sheet.setAttribute("aria-labelledby", "sheetTitle");
    one(article, ".editRequest").onclick = () => {
      article.replaceChildren(...content);
      showContact(true);
    };
  };
}
