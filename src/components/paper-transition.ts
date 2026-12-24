const clamp = (n: number) => Math.max(0, Math.min(1, n));

function ease(n: number) {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
}

function setValue(element: HTMLElement, name: string, value: number, unit = "") {
  const next = Number(value.toFixed(4)) + unit;
  if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
}

export function connectPaper(stage: HTMLElement, chapters: HTMLElement[], motion: boolean) {
  const root = document.documentElement;
  const [, gallery, position, calculator, method, services] = chapters;
  const statements = position.querySelectorAll<HTMLElement>(
    ".position-statements li, .position-content > p",
  );
  const steps = method.querySelectorAll<HTMLElement>(".method-grid > div, .method-note");
  let lastY = NaN;
  let lastHeight = 0;
  let lastWidth = 0;
  let phase = { exit: 0, services: 0, covered: false };

  function update(y: number, height: number) {
    if (lastY === y && lastHeight === height && lastWidth === innerWidth) return phase;
    lastY = y;
    lastHeight = height;
    lastWidth = innerWidth;
    const start = (position.offsetTop - y) / height;
    const end = (services.offsetTop - y) / height;
    const entering = clamp(1.34 - start);
    const leaving = clamp(1.08 - end);
    if (
      stage.dataset.surface === "dark" &&
      ((entering === 0 && phase.exit === 0) || (leaving === 1 && phase.services === 1))
    )
      return phase;
    const tool = 1 + (y - calculator.offsetTop) / height;
    const plan = 1 + (y - method.offsetTop) / height;
    const amount = ease((entering - 0.22) / 0.78) - ease(leaving);
    const departing = leaving > 0;
    const edge = 102 - 131 * amount;
    const covered = motion ? amount === 1 : start <= 0 && end >= 1;
    phase = { exit: ease(entering), services: ease(leaving), covered };
    const topLight = motion ? edge < (departing ? 74 : 5) : start <= 0.06 && end > 0.06;
    const bottomLight = motion ? edge < (departing ? -8 : 89) : start <= 0.94 && end > 0.94;
    root.classList.toggle("paper", topLight);
    root.classList.toggle("paper-nav", bottomLight);
    if (!motion) return phase;

    const state = covered ? "light" : amount === 0 ? "dark" : departing ? "leave" : "enter";
    if (stage.dataset.surface !== state) stage.dataset.surface = state;
    if (amount > 0 && !covered) setValue(stage, "--edge", edge, "%");

    const retreat = ease(entering / 0.41);
    setValue(gallery, "--retreat", retreat);
    if (gallery.inert !== (retreat === 1)) gallery.inert = retreat === 1;
    setValue(position, "--focus", ease((entering - 0.52) / 0.36));
    setValue(position, "--lift", -Math.min(32, Math.max(0, start) * 80), "svh");
    statements.forEach((item, index) => {
      setValue(item, "--step", ease((0.69 - start - index * 0.09) / 0.24));
    });
    setValue(calculator, "--focus", ease(tool / 0.56));
    const departure = ease((0.84 - end) / 0.46);
    setValue(method, "--focus", ease(plan / 0.56) * (1 - departure));
    setValue(method, "--departure", departure);
    steps.forEach((item, index) => {
      setValue(item, "--step", ease((plan - 0.08 - index * 0.09) / 0.36));
    });
    setValue(services, "--arrive", ease((0.76 - end) / 0.35));
    return phase;
  }

  function dispose() {
    gallery.inert = false;
    root.classList.remove("paper", "paper-nav", "scroll-motion");
    delete stage.dataset.surface;
  }

  if (motion) root.classList.add("scroll-motion");
  return { update, dispose };
}
