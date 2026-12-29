import { issue } from "./validation.js";
let opened;
function close() {
  if (!opened) return;
  opened.button.setAttribute("aria-expanded", "false");
  const previous = opened;
  opened = null;
  previous.panel.remove();
}
function upgrade(select) {
  if (select.hidden) return;
  const button = document.createElement("button");
  const refresh = () =>
    (button.textContent = select.selectedOptions[0]?.textContent || "Choose");
  button.type = "button";
  button.className = "pick";
  button.setAttribute("aria-haspopup", "listbox");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", select.name);
  select.hidden = true;
  select.after(button);
  refresh();
  select.addEventListener("change", refresh);
  button.onclick = (e) => {
    e.preventDefault();
    if (opened?.button === button) return close();
    close();
    const panel = document.createElement("div");
    panel.className = "options";
    panel.setAttribute("role", "listbox");
    panel.setAttribute("aria-label", select.name);
    const options = Array.from(select.options, (option, index) => {
      const row = document.createElement("button");
      row.type = "button";
      row.textContent = option.textContent;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(option.selected));
      row.onclick = (event) => {
        event.preventDefault();
        select.selectedIndex = index;
        close();
        button.focus();
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      };
      panel.append(row);
      return row;
    });
    opened = { panel, button };
    button.setAttribute("aria-expanded", "true");
    button.after(panel);
    panel.onkeydown = (event) => {
      const index = options.indexOf(
        /** @type {HTMLButtonElement} */ (event.target),
      );
      const keys = {
        ArrowDown: (index + 1) % options.length,
        ArrowUp: (index + options.length - 1) % options.length,
        Home: 0,
        End: options.length - 1,
      };
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        options[keys[event.key]].focus();
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close();
        button.focus();
      }
    };
    panel.addEventListener("focusout", (e) => {
      if (!panel.contains(/** @type {Node} */ (e.relatedTarget))) close();
    });
    options[select.selectedIndex]?.focus();
  };
}
new MutationObserver(() => {
  for (const select of document.querySelectorAll("select:not([hidden])"))
    upgrade(select);
}).observe(document.body, { subtree: true, childList: true });
document.addEventListener("pointerdown", (event) => {
  if (
    opened &&
    !opened.panel.contains(event.target) &&
    opened.button !== event.target
  )
    close();
});
function validate(input, show) {
  if (
    !input.matches("#lead input,#site input[name=phone]") ||
    input.matches(":disabled")
  )
    return;
  const error = input.validity.badInput
    ? "Enter a number."
    : input.name === "consent"
      ? input.checked
        ? ""
        : "Tick the box to save this demo enquiry."
      : issue(input.name === "phone" ? "Phone" : input.name, input.value);
  input.setCustomValidity(error);
  if (!show && !input.hasAttribute("aria-invalid")) return;
  const label = input.closest("label,.quantityLine");
  if (!label) return;
  let hint = label.querySelector(".warning");
  if (!hint) {
    hint = document.createElement("span");
    hint.id =
      "warning-" +
      input.form.elements.namedItem(input.name).name.replaceAll(" ", "-");
    hint.className = "warning";
    hint.setAttribute("aria-live", "polite");
    label.append(hint);
    input.setAttribute("aria-describedby", hint.id);
  }
  input.setAttribute("aria-invalid", String(!input.validity.valid));
  hint.textContent = error || input.validationMessage;
}
document.addEventListener(
  "input",
  (e) => {
    const input = /** @type {HTMLInputElement} */ (e.target);
    if (input.matches("#lead input")) {
      if (input.inputMode === "numeric" && !/^[0-9]*$/.test(input.value)) {
        input.value = input.value.replace(/[^0-9]/g, "");
        input.setCustomValidity("Use digits only.");
        validate(input, true);
        return;
      }
      validate(input, false);
    }
  },
  true,
);
document.addEventListener("focusout", (e) => validate(e.target, true));
document.addEventListener("invalid", (e) => validate(e.target, true), true);
document.addEventListener(
  "submit",
  (event) => {
    const form = /** @type {HTMLFormElement} */ (event.target);
    if (form.id !== "lead" || form.querySelector(".contactStep:disabled"))
      return;
    for (const input of form.querySelectorAll("input")) validate(input, true);
    if (!form.reportValidity()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  },
  true,
);

document.addEventListener("paste", (event) => {
  const target = /** @type {HTMLInputElement} */ (event.target);
  if (!target.matches(":is(#lead,#site) input[inputmode=numeric]")) return;
  const raw = event.clipboardData.getData("text");
  const candidate =
    target.value.slice(0, target.selectionStart) +
    raw +
    target.value.slice(target.selectionEnd);
  if (candidate.length > target.maxLength || /[^0-9]/.test(raw)) {
    event.preventDefault();
    target.value = "";
    target.dispatchEvent(new Event("input", { bubbles: true }));
    validate(target, true);
    target.reportValidity();
  }
});
document.addEventListener("beforeinput", (event) => {
  const input = /** @type {HTMLInputElement} */ (event.target);
  if (
    input.matches(":is(#lead,#site) input[inputmode=numeric]") &&
    event.data &&
    /[^0-9]/.test(event.data)
  )
    event.preventDefault();
});
