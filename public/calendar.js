import { today } from "./validation.js";
const calendar = document.createElement("dialog");
calendar.className = "calendar";
calendar.setAttribute("aria-labelledby", "calendarTitle");
document.body.append(calendar);
const months = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const full = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "full",
  timeZone: "UTC",
});
const short = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const stamp = (date) => date.toISOString().slice(0, 10);
const from = (value) => new Date(value + "T00:00:00Z");
function shift(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}
function jump(date, n) {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + n);
  const last = shift(
    new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 1)),
    -1,
  );
  result.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
  return result;
}
let source, active;
function setDate(value) {
  source.value = value;
  source.dispatchEvent(new Event("input", { bubbles: true }));
  source.dispatchEvent(new Event("change", { bubbles: true }));
  calendar.close();
}
function clamp(value) {
  const date = stamp(value);
  if (source.min && date < source.min) return from(source.min);
  if (source.max && date > source.max) return from(source.max);
  return value;
}
function chooseMonth(year) {
  const min = source.min ? from(source.min) : from("0001-01-01");
  const max = source.max ? from(source.max) : from("9999-12-31");
  const picker = calendar.querySelector(".monthNav");
  const grid = calendar.querySelector(".dates");
  picker.innerHTML =
    '<button type=button aria-label="Previous year" data-year="' +
    (year - 1) +
    '" ' +
    (year <= min.getUTCFullYear() ? "disabled" : "") +
    ">←</button><h3 id=calendarTitle aria-live=polite>" +
    year +
    '</h3><button type=button aria-label="Next year" data-year="' +
    (year + 1) +
    '" ' +
    (year >= max.getUTCFullYear() ? "disabled" : "") +
    ">→</button>";
  grid.className = "dates yearView";
  grid.setAttribute("aria-label", "Choose month");
  grid.innerHTML = Array.from({ length: 12 }, (_, index) => {
    const date = from(
      year.toString().padStart(4, "0") +
        "-" +
        String(index + 1).padStart(2, "0") +
        "-01",
    );
    const disabled = jump(date, 1) <= min || date > max;
    return (
      '<button type=button data-month="' +
      stamp(date) +
      '" aria-pressed="' +
      (active.getUTCMonth() === index && active.getUTCFullYear() === year) +
      '" ' +
      (disabled ? "disabled" : "") +
      ">" +
      months.format(date).split(" ")[0] +
      "</button>"
    );
  }).join("");
  const focus = /** @type {HTMLButtonElement} */ (
    grid.querySelector("[aria-pressed=true]:not(:disabled)") ||
      grid.querySelector("button:not(:disabled)")
  );
  focus?.focus({ preventScroll: true });
}
function paint() {
  const first = shift(active, 1 - active.getUTCDate());
  const start = shift(first, -((first.getUTCDay() + 6) % 7));
  const end = jump(first, 1);
  const weeks = Math.ceil((+end - +start) / 604800000);
  const selected = source.value;
  const now = today();
  const early = source.min && stamp(first) <= source.min;
  const late = source.max && stamp(end) > source.max;
  calendar.innerHTML = `<div class=calTop><small>${source.name === "Date" ? "Event date" : "Batch expiry"}</small><button type=button aria-label="Close calendar" data-cal=close>×</button></div>
 <div class=monthNav><button type=button data-cal=previous aria-label="Previous month" ${early ? "disabled" : ""}>←</button>
 <h3 id=calendarTitle aria-live=polite><button data-cal=jump type=button aria-label="Change month and year">${months.format(active)} ⌄</button></h3>
 <button type=button data-cal=next aria-label="Next month" ${late ? "disabled" : ""}>→</button></div>
 <div class=dates role=group aria-label="Choose a date">${["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => "<small aria-hidden=true>" + d + "</small>").join("")}
 ${Array.from({ length: weeks * 7 }, (_, idx) => {
   const date = shift(start, idx);
   const day = stamp(date);
   if (date < first || date >= end) return "<i></i>";
   const disabled =
     (source.min && day < source.min) || (source.max && day > source.max);
   return `<button type=button data-day="${day}" aria-label="${full.format(date)}" ${day === now ? "aria-current=date" : ""} aria-pressed="${selected === day}" tabindex="${day === stamp(active) ? 0 : -1}" ${disabled ? "disabled" : ""}>${date.getUTCDate()}</button>`;
 }).join("")}</div>
 <div class=calFooter><button type=button data-cal=today>Today</button>${source.required ? "<button type=button data-cal=week>In a week</button>" : "<button type=button data-cal=clear>Clear date</button>"}</div>`;
  /** @type {HTMLButtonElement} */ (
    calendar.querySelector('[tabindex="0"]')
  )?.focus({ preventScroll: true });
}
function open(input) {
  source = input;
  if (input.name === "Date") input.min = today();
  active = clamp(from(input.value || today()));
  calendar.showModal();
  paint();
}
calendar.addEventListener("click", (event) => {
  const el = /** @type {Element} */ (event.target);
  const button = el.closest("button");
  if (!button) {
    if (el === calendar) {
      const bounds = calendar.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        calendar.close();
    }
    return;
  }
  if (button.dataset.year) return chooseMonth(Number(button.dataset.year));
  if (button.dataset.month) {
    active = clamp(from(button.dataset.month));
    return paint();
  }
  if (button.dataset.day) return setDate(button.dataset.day);
  switch (button.dataset.cal) {
    case "jump":
      chooseMonth(active.getUTCFullYear());
      break;
    case "close":
      calendar.close();
      break;
    case "today":
      setDate(today());
      break;
    case "week":
      setDate(stamp(shift(from(today()), 7)));
      break;
    case "clear":
      setDate("");
      break;
    default: {
      const direction = button.dataset.cal === "next" ? 1 : -1;
      active = clamp(jump(active, direction));
      paint();
      /** @type {HTMLButtonElement} */ (
        calendar.querySelector(
          '[data-cal="' + button.dataset.cal + '"]:not(:disabled)',
        )
      )?.focus();
    }
  }
});
calendar.onkeydown = (event) => {
  if (!(/** @type {Element} */ (event.target).closest("[data-day]"))) return;
  const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  if (Object.hasOwn(delta, event.key)) active = shift(active, delta[event.key]);
  else if (["PageUp", "PageDown"].includes(event.key))
    active = jump(
      active,
      (event.shiftKey ? 12 : 1) * (event.key === "PageUp" ? -1 : 1),
    );
  else if (event.key === "Home" || event.key === "End")
    active = shift(
      active,
      (event.key === "Home" ? 0 : 6) - ((active.getUTCDay() + 6) % 7),
    );
  else return;
  event.preventDefault();
  active = clamp(active);
  paint();
};
function upgrade(input) {
  input.dataset.calendar = "ready";
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "dateChoice";
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.innerHTML =
    '<svg aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7 2v6m10-6v6M3 11h18"/></svg><b></b>';
  const update = () => {
    const human = input.value
      ? short.format(from(input.value))
      : "Choose a date";
    trigger.querySelector("b").textContent = human;
    trigger.setAttribute(
      "aria-label",
      (input.name === "Date" ? "Event date" : "Expiry date") + ", " + human,
    );
    trigger.setAttribute(
      "aria-invalid",
      String(
        input.getAttribute("aria-invalid") === "true" ||
          (!!input.value && !input.validity.valid),
      ),
    );
  };
  input.after(trigger);
  input.tabIndex = -1;
  input.addEventListener("click", (event) => {
    event.preventDefault();
    if (!calendar.open) open(input);
  });
  input.setAttribute("aria-hidden", "true");
  input.addEventListener("focus", () => {
    if (!calendar.open) trigger.focus({ preventScroll: true });
  });
  input.addEventListener("input", update);
  input.addEventListener("change", update);
  input.addEventListener("invalid", (event) => {
    event.preventDefault();
    update();
    trigger.focus();
  });
  trigger.onclick = (event) => {
    event.preventDefault();
    open(input);
  };
  update();
}
new MutationObserver(() => {
  for (const input of document.querySelectorAll(
    "input[type=date]:not([data-calendar])",
  ))
    upgrade(input);
}).observe(document.body, { subtree: true, childList: true });
