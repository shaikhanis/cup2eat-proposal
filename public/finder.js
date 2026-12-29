export function mountFinder(root, products, escape) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pairings = ["Espresso", "Cold coffee", "Masala chai", "Mocha", "Rabri"];
  const lines = [
    "A short, intense sip and a cocoa finish.",
    "A mellow biscuit for a long, cool coffee.",
    "A cardamom crunch for your afternoon chai.",
    "Try a chocolate rim with a creamy mocha.",
    "Spoon a little rabri into a biscuit kulhad.",
  ];
  const counter = (n) => String(n).padStart(2, "0");
  let current = 0,
    playing = false,
    pointer = null;
  root.innerHTML = `<div id=slide tabindex=0 role=group aria-label="Flavour slides" aria-live=polite></div>
 <div class=chooser>${products.map((p, i) => `<button data-index="${i}" aria-label="Show ${escape(p.name)}"><i class="art${i}"></i>${escape(p.name)}</button>`).join("")}</div>
 <div class=transport><button aria-label="Previous flavour" data-action=prev>←</button><strong></strong><div class=meter><b></b></div><button aria-label="Next flavour" data-action=next>→</button><button data-action=play>Play</button></div>`;
  const stage = root.querySelector("#slide");
  const play = root.querySelector("[data-action=play]");
  function draw(index) {
    current = (index + products.length) % products.length;
    const cup = products[current];
    root.dataset.tone = current;
    stage.innerHTML = `<div class=tasting><small>Suggested pairing · ${pairings[current]}</small><h2>${escape(cup.name)}</h2><p>${escape(cup.description || lines[current])}</p><a class=btn href="cup-${cup.id}.html">Explore this cup ↗</a></div><div class="art art${current}"><div class=cookie></div><em>Concept illustration</em></div>`;
    root.querySelector("strong").textContent =
      counter(current + 1) + " / " + counter(products.length);
    root.querySelector(".meter b").style.width =
      ((current + 1) * 100) / products.length + "%";
    root
      .querySelectorAll("[data-index]")
      .forEach((el, i) =>
        el.setAttribute("aria-pressed", String(i === current)),
      );
  }
  function autoplay(enabled) {
    playing = enabled;
    play.textContent = playing ? "Pause" : "Play";
    stage.setAttribute("aria-live", playing ? "off" : "polite");
  }
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    event.stopPropagation();
    if (button === play) return autoplay(!playing);
    autoplay(false);
    draw(
      button.dataset.index !== undefined
        ? +button.dataset.index
        : current + (button.dataset.action === "next" ? 1 : -1),
    );
  });
  stage.onkeydown = (e) => {
    const keys = {
      ArrowRight: current + 1,
      ArrowLeft: current - 1,
      Home: 0,
      End: products.length - 1,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      autoplay(false);
      draw(keys[e.key]);
    }
  };
  stage.onpointerdown = (e) => {
    if (e.isPrimary && !e.target.closest("a") && e.button === 0) {
      pointer = e;
      stage.setPointerCapture(e.pointerId);
    }
  };
  stage.onpointercancel = () => (pointer = null);
  stage.onpointerup = (e) => {
    if (pointer?.pointerId !== e.pointerId) return;
    const dx = e.clientX - pointer.clientX;
    if (
      Math.abs(dx) > 42 &&
      Math.abs(dx) > Math.abs(e.clientY - pointer.clientY)
    ) {
      autoplay(false);
      draw(current + (dx < 0 ? 1 : -1));
    }
    pointer = null;
  };
  root.onfocusin = () => autoplay(false);
  root.onmouseenter = () => autoplay(false);
  const timer = setInterval(() => {
    if (!root.isConnected) return clearInterval(timer);
    if (
      playing &&
      !document.hidden &&
      !document.querySelector("dialog[open]") &&
      root.getBoundingClientRect().bottom > 0 &&
      root.getBoundingClientRect().top < innerHeight
    )
      draw(current + 1);
  }, 5500);
  autoplay(!reduced.matches);
  draw(0);
}
