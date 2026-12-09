type RepelChar = {
  element: HTMLElement;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  moved: boolean;
};

type RepelArt = {
  root: HTMLElement;
  strength: number;
  radius: number;
  chars: RepelChar[];
  left: number;
  top: number;
  right: number;
  bottom: number;
};

const STIFFNESS = 0.18;
const DAMPING = 0.66;
const SETTLE_DISTANCE = 0.05;
const SETTLE_VELOCITY = 0.01;

type AsciiTone = "white" | "blue" | "pink" | "yellow" | "green" | "brown";

const BUTTERFLY_TONES: Record<string, AsciiTone> = {
  _: "white",
  "(": "white",
  ")": "white",
  "|": "white",
  "/": "white",
  "\\": "white",
  "#": "pink",
  "0": "pink",
  O: "pink",
  "*": "blue",
  "=": "blue",
};

const GARDEN_TONES: Record<string, AsciiTone> = {
  "8": "brown",
  Y: "brown",
  P: "brown",
  ":": "green",
  "|": "green",
  ",": "green",
  "#": "yellow",
  "0": "yellow",
  O: "yellow",
  "%": "yellow",
  _: "yellow",
  "(": "yellow",
  ")": "yellow",
};

function tonesFor(root: HTMLElement) {
  if (root.classList.contains("butterfly-art")) return BUTTERFLY_TONES;
  if (root.classList.contains("ascii-garden")) return GARDEN_TONES;
  return {};
}

const arts: RepelArt[] = [];
let pointerActive = false;
let pointerX = 0;
let pointerY = 0;
let pointerClientX = 0;
let pointerClientY = 0;
let frame = 0;
let resizeTimer = 0;

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function wrapAsciiChars(root: HTMLElement, withFlies: boolean) {
  const fragment = document.createDocumentFragment();
  const tones = tonesFor(root);

  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const wrapper = document.createElement("span");
      wrapper.className = "ascii-char";
      wrapper.append(node);
      fragment.append(wrapper);
      continue;
    }

    if (node.nodeType !== Node.TEXT_NODE) continue;

    for (const character of node.nodeValue ?? "") {
      if (character === "\n" || character === " " || character === "\t") {
        fragment.append(document.createTextNode(character));
        continue;
      }

      const span = document.createElement("span");
      span.className = "ascii-char";

      const tone = tones[character];
      if (tone) {
        span.classList.add(`ascii-tone-${tone}`);
      }

      if (withFlies && character === ".") {
        const fly = document.createElement("span");
        fly.className = "fly";
        fly.textContent = ".";
        const x = (0.4 + Math.random() * 0.4) * (Math.random() < 0.5 ? -1 : 1);
        const y = (0.3 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1);
        fly.style.setProperty("--fly-x", `${x.toFixed(2)}em`);
        fly.style.setProperty("--fly-y", `${y.toFixed(2)}em`);
        fly.style.setProperty("--fly-delay", `-${(Math.random() * 6).toFixed(2)}s`);
        fly.style.setProperty("--fly-duration", `${(3.5 + Math.random() * 4).toFixed(2)}s`);
        span.append(fly);
      } else {
        span.textContent = character;
      }

      fragment.append(span);
    }
  }

  root.replaceChildren(fragment);
}

function measure(art: RepelArt) {
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;

  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;

  for (const char of art.chars) {
    const rect = char.element.getBoundingClientRect();
    char.baseX = rect.left - char.x + rect.width / 2 + scrollX;
    char.baseY = rect.top - char.y + rect.height / 2 + scrollY;

    left = Math.min(left, char.baseX);
    top = Math.min(top, char.baseY);
    right = Math.max(right, char.baseX);
    bottom = Math.max(bottom, char.baseY);
  }

  art.left = left;
  art.top = top;
  art.right = right;
  art.bottom = bottom;
}

function remeasureAll() {
  for (const art of arts) {
    measure(art);
  }
}

function wake() {
  if (!frame) {
    frame = requestAnimationFrame(tick);
  }
}

function settle() {
  pointerActive = false;
  wake();
}

function tick() {
  frame = 0;

  let active = false;

  for (const art of arts) {
    const near =
      pointerActive &&
      pointerX >= art.left - art.radius &&
      pointerX <= art.right + art.radius &&
      pointerY >= art.top - art.radius &&
      pointerY <= art.bottom + art.radius;

    for (const char of art.chars) {
      let targetX = 0;
      let targetY = 0;

      if (near) {
        const dx = char.baseX - pointerX;
        const dy = char.baseY - pointerY;
        const distance = Math.hypot(dx, dy);

        if (distance < art.radius) {
          if (distance > 0.001) {
            const falloff = 1 - distance / art.radius;
            targetX = (dx / distance) * art.strength * falloff;
            targetY = (dy / distance) * art.strength * falloff;
          } else {
            targetX = art.strength;
          }
        }
      }

      if (
        targetX === 0 &&
        targetY === 0 &&
        char.x === 0 &&
        char.y === 0 &&
        char.vx === 0 &&
        char.vy === 0
      ) {
        continue;
      }

      char.vx = (char.vx + (targetX - char.x) * STIFFNESS) * DAMPING;
      char.vy = (char.vy + (targetY - char.y) * STIFFNESS) * DAMPING;
      char.x += char.vx;
      char.y += char.vy;

      const settled =
        Math.abs(targetX - char.x) < SETTLE_DISTANCE &&
        Math.abs(targetY - char.y) < SETTLE_DISTANCE &&
        Math.abs(char.vx) < SETTLE_VELOCITY &&
        Math.abs(char.vy) < SETTLE_VELOCITY;

      if (settled && targetX === 0 && targetY === 0) {
        char.x = 0;
        char.y = 0;
        char.vx = 0;
        char.vy = 0;

        if (char.moved) {
          char.element.style.left = "";
          char.element.style.top = "";
          char.moved = false;
        }

        continue;
      }

      char.element.style.left = `${char.x.toFixed(2)}px`;
      char.element.style.top = `${char.y.toFixed(2)}px`;
      char.moved = true;

      if (!settled) {
        active = true;
      }
    }
  }

  if (active) {
    frame = requestAnimationFrame(tick);
  }
}

function updatePointer(clientX: number, clientY: number) {
  pointerClientX = clientX;
  pointerClientY = clientY;
  pointerX = clientX + window.scrollX;
  pointerY = clientY + window.scrollY;
}

export function initAsciiRepel() {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  for (const root of document.querySelectorAll<HTMLElement>("[data-repel]")) {
    if (root.dataset.repelReady) continue;
    root.dataset.repelReady = "true";

    wrapAsciiChars(root, root.hasAttribute("data-repel-flies"));

    if (reduceMotion) continue;

    const chars = Array.from(
      root.querySelectorAll<HTMLElement>(".ascii-char"),
    ).map<RepelChar>((element) => ({
      element,
      baseX: 0,
      baseY: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      moved: false,
    }));

    if (chars.length === 0) continue;

    const art: RepelArt = {
      root,
      strength: toNumber(root.dataset.repelStrength, 12),
      radius: toNumber(root.dataset.repelRadius, 100),
      chars,
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    };

    arts.push(art);
    measure(art);
  }

  if (arts.length === 0) return;

  document.fonts?.ready.then(remeasureAll);

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;

      updatePointer(event.clientX, event.clientY);
      pointerActive = true;
      wake();
    },
    { passive: true },
  );

  window.addEventListener(
    "scroll",
    () => {
      if (!pointerActive) return;

      updatePointer(pointerClientX, pointerClientY);
      wake();
    },
    { passive: true },
  );

  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(remeasureAll, 100);
    },
    { passive: true },
  );

  document.documentElement.addEventListener("pointerleave", settle);
  window.addEventListener("blur", settle);
}

