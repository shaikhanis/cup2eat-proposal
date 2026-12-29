const tones = ["#eac2a2", "#f5deaa", "#ccdcbc", "#e8b59e", "#f2ca94"];
export function makeCard(product, escape, saved, description) {
  const { id, name, price, stock } = product;
  const label = escape(name);
  const selected = saved.includes(id);
  const url = "cup-" + id + ".html";
  return `<div class="item productCard" style="--tint:${tones[id]}">
 <a class="art art${id}" href="${url}" aria-label="Explore ${label}">
 <div class=cookie></div><span>Concept illustration</span></a>
 <button type=button class=bookmark data-action="saveCup/${id}" aria-label="Save ${label}" aria-pressed="${selected}">${selected ? "♥ Saved" : "♡ Save"}</button>
 <div class=copy><small>${id < 3 ? "Classic" : "Speciality"}</small>
 <h3>${label}</h3><p>${escape(product.description || description)}</p>
 <div class=offer><div><strong>${price ? "₹" + escape(price) : "Price on request"}</strong><small>${stock === "" ? "Confirm availability" : +stock ? escape(stock) + " in stock" : "Out of stock"}</small></div><a class=btn aria-label="Choose ${label}" href="${url}">Choose ↗</a></div></div></div>`;
}
export function attachRail(track, comparison = false) {
  if (!track.children.length || track.closest(".sliderShell")) return;
  const shell = document.createElement("div");
  shell.className = "sliderShell";
  shell.setAttribute("role", "region");
  shell.setAttribute("aria-label", "Browse cups");
  track.before(shell);
  shell.append(track);
  track.classList.add("counter");
  track.tabIndex = 0;
  const bar = document.createElement("div");
  bar.className = "slideBar";
  bar.innerHTML = `<div class=timeline><div></div></div><span role=status></span><button type=button aria-label="Previous cups">←</button><button type=button aria-label="Next cups">→</button>${comparison ? "<button type=button aria-pressed=false>Show grid</button>" : ""}`;
  shell.append(bar);
  const [previous, next, grid] = bar.querySelectorAll("button");
  const cards = Array.from(track.children);
  track.setAttribute(
    "aria-label",
    "Swipe or use left and right arrows to browse",
  );
  track.setAttribute("role", "group");
  const last = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const stride = () =>
    cards[0].getBoundingClientRect().width +
    parseFloat(getComputedStyle(track).columnGap);
  function update() {
    const end = last();
    const left = Math.max(0, track.scrollLeft);
    const index = Math.round(left / stride());
    const visible = Math.min(
      cards.length,
      Math.round((track.clientWidth + 18) / stride()),
    );
    const endIndex = Math.min(index + visible, cards.length);
    const value = shell.classList.contains("compare")
      ? "All " + cards.length + " cups"
      : (index + 1 === endIndex
          ? String(endIndex)
          : [index + 1, endIndex].join("–")) +
        " of " +
        cards.length;
    const status = bar.querySelector("span");
    if (status.textContent !== value) status.textContent = value;
    previous.disabled = left < 2;
    next.disabled = left >= end - 2;
    const progress = /** @type {HTMLElement} */ (
      bar.querySelector(".timeline div")
    );
    progress.style.transform =
      "translateX(" + (end ? Math.min(100, (left / end) * 100) : 0) + "%)";
    progress.style.width = (end ? 50 : 100) + "%";
    bar.hidden = end < 2 && !shell.classList.contains("compare");
  }
  function move(direction) {
    const target = Math.max(
      0,
      Math.min(
        last(),
        Math.round(track.scrollLeft / stride() + direction) * stride(),
      ),
    );
    track.scrollTo({
      left: target,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  previous.onclick = () => move(-1);
  next.onclick = () => move(1);
  if (grid)
    grid.onclick = () => {
      const expanded = shell.classList.toggle("compare");
      grid.textContent = expanded ? "Show slider" : "Show grid";
      grid.setAttribute("aria-pressed", String(expanded));
      update();
    };
  track.addEventListener("scroll", update, { passive: true });
  track.onkeydown = (e) => {
    if (shell.classList.contains("compare")) return;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      move(e.key === "Home" ? -cards.length : cards.length);
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      move(e.key === "ArrowRight" ? 1 : -1);
    }
  };
  let drag;
  track.onpointerdown = (e) => {
    if (
      e.pointerType !== "mouse" ||
      e.button !== 0 ||
      e.target.closest("button") ||
      shell.classList.contains("compare")
    )
      return;
    drag = { start: e.clientX, left: track.scrollLeft, active: false };
  };
  track.onpointerleave = () => {
    if (!drag?.active) drag = null;
  };
  track.ondragstart = (e) => e.preventDefault();
  track.onpointermove = (e) => {
    if (!drag || !e.buttons) return;
    const delta = drag.start - e.clientX;
    if (!drag.active && Math.abs(delta) < 7) return;
    drag.active = true;
    track.setPointerCapture(e.pointerId);
    track.classList.add("dragging");
    track.scrollLeft = drag.left + delta;
  };
  track.onlostpointercapture =
    track.onpointercancel =
    track.onpointerup =
      () => {
        if (drag?.active) {
          track.classList.remove("dragging");
          move(0);
        }
        drag = null;
      };
  const observer = new ResizeObserver(() => {
    if (!track.isConnected) observer.disconnect();
    else update();
  });
  observer.observe(track);
  update();
  return observer;
}
