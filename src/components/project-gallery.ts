const leadIn = 0.85;
const travel = (count: number) => count + 0.55;

export function connectGallery(root: HTMLElement, motion: boolean) {
  const stage = root.querySelector<HTMLElement>(".project-stage")!;
  const slides = [...stage.querySelectorAll<HTMLElement>(".project-step")];
  const [previous, next] = stage.querySelectorAll<HTMLButtonElement>(".project-controls button");
  const counter = stage.querySelector<HTMLElement>('[role="status"] b')!;
  const compact = window.matchMedia("(max-width: 700px)");
  const listeners = new AbortController();
  const { signal } = listeners;
  let selected = -1;
  const last = slides.length - 1;
  const distance = () => Math.max(1, root.offsetHeight - stage.offsetHeight);
  const move = (index: number) => {
    if (index < 0 || index > last) return;
    const fraction = (index + leadIn) / travel(slides.length);
    window.scrollTo({
      top: root.offsetTop + distance() * fraction,
      behavior: motion ? "smooth" : "instant",
    });
  };
  previous.addEventListener("click", () => move(selected - 1), { signal });
  next.addEventListener("click", () => move(selected + 1), { signal });
  stage.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      if (slides[selected]?.contains(document.activeElement))
        (event.key === "ArrowLeft" ? previous : next).focus({ preventScroll: true });
      move(selected + (event.key === "ArrowLeft" ? -1 : 1));
    },
    { signal },
  );

  let start: Touch | undefined;
  stage.addEventListener(
    "touchstart",
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    },
    { signal, passive: true },
  );
  stage.addEventListener(
    "touchcancel",
    () => {
      start = undefined;
    },
    { signal, passive: true },
  );
  stage.addEventListener(
    "touchend",
    (event) => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = undefined;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.5 * Math.abs(dy))
        move(selected + (dx < 0 ? 1 : -1));
    },
    { signal, passive: true },
  );

  function update(y: number) {
    const fraction = (y - root.offsetTop) / distance();
    const progress = Math.min(last, Math.max(0, fraction) * travel(slides.length) - leadIn);
    const current = Math.max(0, Math.round(progress));
    if (selected === current && (!motion || fraction < -0.18 || fraction > 1.22)) return fraction;
    if (current !== selected) {
      selected = current;
      counter.textContent = String(selected + 1).padStart(2, "0");
      previous.setAttribute("aria-disabled", String(selected === 0));
      next.setAttribute("aria-disabled", String(selected === last));
    }
    slides.forEach((slide, i) => {
      const offset = i - progress;
      const near = motion ? Math.abs(offset) <= 1.7 : i === selected;
      slide.inert = i !== selected;
      slide.hidden = !near;
      if (!near) return;
      const x = motion ? offset * (compact.matches ? 112 : 74) : 0;
      const angle = motion ? -offset * (compact.matches ? 14 : 30) + (compact.matches ? 0 : 9) : 0;
      const depth = motion ? -Math.abs(offset) * (compact.matches ? 100 : 270) : 0;
      const fade = motion ? Math.min(1, Math.max(0, (Math.abs(offset) - 0.41) / 0.22)) : 0;
      slide.style.setProperty("--shift", x + "vw");
      slide.style.setProperty("--angle", angle + "deg");
      slide.style.setProperty("--depth", depth + "px");
      slide.style.setProperty(
        "--copy",
        String(i === selected ? 1 - fade * fade * (3 - 2 * fade) : 0),
      );
    });
    return fraction;
  }

  return { update, dispose: () => listeners.abort() };
}
