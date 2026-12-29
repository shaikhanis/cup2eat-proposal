const find = (selector) =>
  /** @type {HTMLElement} */ (document.querySelector(selector));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const compact = matchMedia("(max-width: 800px)");
const toggle = find("header .menu");
const drawer = document.createElement("dialog");
drawer.className = "sideSheet";
drawer.id = "navigation";
drawer.setAttribute("aria-label", "Main menu");
const cross =
  '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg>';
toggle.innerHTML =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 5H22M7 12H22M2 19H22"/></svg>';
toggle.setAttribute("aria-controls", drawer.id);
toggle.setAttribute("aria-haspopup", "dialog");
toggle.setAttribute("aria-expanded", "false");
drawer.innerHTML = `<div class=navTop><div class=logo>${find("header .logo").innerHTML}</div><button type=button aria-label="Close menu" autofocus>${cross}</button></div><nav aria-label="Mobile"></nav><div class=drawerEnd><button data-action=sample>Request sample ↗</button><button data-action=quote>Wholesale quote ↗</button></div>`;
document.body.append(drawer);
const menu = drawer.querySelector("nav");
for (const source of document.querySelectorAll("header nav a")) {
  const link = /** @type {HTMLAnchorElement} */ (source.cloneNode(true));
  link.removeAttribute("class");
  menu.append(link);
}
let closing = false;
function shut(immediate = false) {
  if (!drawer.open) return;
  toggle.setAttribute("aria-expanded", "false");
  if (immediate || calm.matches) {
    drawer.close();
    return;
  }
  if (closing) return;
  closing = true;
  drawer.classList.add("leaving");
  drawer.getAnimations().forEach((animation) => animation.finish());
  drawer
    .animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(105%)" }],
      { duration: 220, easing: "ease-in", fill: "forwards" },
    )
    .finished.then(() => {
      if (closing) drawer.close();
    })
    .catch(() => {});
}
drawer.addEventListener("close", () => {
  closing = false;
  drawer.getAnimations().forEach((anim) => anim.cancel());
  drawer.classList.remove("leaving");
  toggle.setAttribute("aria-expanded", "false");
});
drawer.addEventListener("cancel", (e) => {
  e.preventDefault();
  shut();
});
drawer.addEventListener("click", (event) => {
  const target = /** @type {Element} */ (event.target);
  if (target.closest("a,[data-action]")) shut(true);
  else if (
    target.closest(".navTop button") ||
    event.clientX < drawer.getBoundingClientRect().left
  )
    shut();
});
let gesture;
drawer.onpointerdown = (event) => {
  gesture = [event.clientX, event.clientY];
};
drawer.onpointerup = (event) => {
  if (!gesture) return;
  const dx = event.clientX - gesture[0];
  if (dx > 65 && dx > 1.6 * Math.abs(event.clientY - gesture[1])) shut();
  gesture = null;
};
drawer.onpointercancel = () => (gesture = null);
compact.addEventListener("change", () => shut(true));
window.addEventListener("pagehide", () => shut(true));
export function openMenu() {
  if (drawer.open) return;
  for (const link of menu.querySelectorAll("a")) {
    if (link.pathname === location.pathname)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  toggle.setAttribute("aria-expanded", "true");
  drawer.showModal();
  drawer.scrollTop = 0;
}
export function ribbon() {
  const host = find(".strip");
  if (!host) return;
  const repeat = document.createElement("div");
  repeat.className = "repeatLine";
  repeat.setAttribute("aria-hidden", "true");
  const words = host.textContent
    .trim()
    .split(/[^a-zA-Z]+/)
    .filter(Boolean);
  const unit =
    "<div>" + words.map((word) => "<i>✦</i>" + word).join("") + "</div>";
  repeat.innerHTML = unit.repeat(10);
  const pause = document.createElement("button");
  pause.type = "button";
  function state(still) {
    host.classList.toggle("paused", still);
    pause.setAttribute(
      "aria-label",
      still ? "Play scrolling text" : "Pause scrolling text",
    );
    pause.innerHTML = still ? "▶" : "Ⅱ";
  }
  pause.onclick = () => state(!host.classList.contains("paused"));
  host.innerHTML = "<span class=sr>" + words.join(". ") + ".</span>";
  host.append(repeat, pause);
  state(false);
}
const canPoint = matchMedia("(hover:hover) and (pointer:fine)");
let active,
  frame = 0;
function reset() {
  if (!active) return;
  active.style.removeProperty("--pitch");
  active.style.removeProperty("--yaw");
  active.style.removeProperty("--glowX");
  active = null;
}
document.addEventListener(
  "pointermove",
  (event) => {
    if (calm.matches || !canPoint.matches || event.pointerType !== "mouse")
      return;
    const surface = /** @type {HTMLElement} */ (event.target).closest(
      ".hero figure,.productCard .art,#slide .art",
    );
    if (surface !== active) reset();
    if (!surface) return;
    active = surface;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!active) return;
      const rect = active.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      active.style.setProperty("--pitch", (-y * 20).toFixed(2) + "deg");
      active.style.setProperty("--yaw", (x * 24).toFixed(2) + "deg");
      active.style.setProperty("--glowX", ((x + 0.5) * 100).toFixed(1) + "%");
    });
  },
  { passive: true },
);
document.addEventListener("pointerleave", reset);
window.addEventListener("blur", reset);
calm.addEventListener("change", reset);
