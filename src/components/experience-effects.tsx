"use client";

import { useEffect, useRef, useState } from "react";

const chapters = [
  ["DEMAND", "demand"],
  ["PROOF", "proof"],
  ["POSITION ZERO", "position-zero"],
  ["CALCULATOR", "calculator"],
  ["METHOD", "method"],
  ["SERVICES", "services"],
];

const clamp = (n: number) => Math.max(0, Math.min(n, 1));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

export default function ExperienceEffects() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animateScene = !paused && !reduced && !reducedMotion;
    let disposed = false;
    let scene: Awaited<ReturnType<(typeof import("./scene"))["createScene"]>> | undefined;
    let frame = 0,
      timer = 0,
      current = window.scrollY,
      target = current,
      pointerX = 0,
      pointerY = 0;
    const chapterElements = chapters.map(([, id]) => document.getElementById(id)!);
    const links = [...nav.current!.querySelectorAll("a")];
    const [, proof, position, calculator, , services] = chapterElements;
    const end = document.getElementById("cognexa")!;
    const hero = document.querySelector<HTMLElement>(".hero-frame")!;
    const demand = document.querySelector<HTMLElement>(".demand-section")!;
    const opening = hero.querySelector<HTMLElement>(".opening")!;
    const intro = hero.querySelector<HTMLElement>(".hero-inner")!;
    const projects = [...document.querySelectorAll<HTMLElement>(".project-step")];
    const features = [...document.querySelectorAll<HTMLElement>(".feature-section")];
    const compact = window.matchMedia("(max-width: 700px)");
    const viewport = stage.current!;
    const navigation = nav.current!;
    let previousFrame = performance.now(),
      start = 0,
      lastChapter = -1;
    const skipIntro = target > 0 || !!location.hash || root.classList.contains("intro-played");
    const schedule = () => {
      if (frame || document.hidden || disposed) return;
      window.clearTimeout(timer);
      frame = requestAnimationFrame(animate);
    };
    const animate = (time: number) => {
      frame = 0;
      const smoothing = 1 - Math.exp(-Math.min(time - previousFrame, 80) / 80);
      previousFrame = time;
      current = scene ? current + (target - current) * smoothing : target;
      if (Math.abs(target - current) < 0.35) current = target;
      const h = viewport.clientHeight || innerHeight;
      const y = current / h;
      if (y > 0.05) root.classList.remove("play-intro");
      const portfolio =
        (current - proof.offsetTop) / Math.max(1, position.offsetTop - proof.offsetTop - h);
      const visible = current < end.offsetTop + h;
      const paper =
        current >= calculator.offsetTop - h * 0.1 && current < services.offsetTop - h * 0.1;
      const servicesPhase = smooth((current - services.offsetTop + h) / h);
      const exit = smooth((current - position.offsetTop + h) / h);
      const active = chapterElements.reduce(
        (idx, el, i) => (current >= el.offsetTop - h * 0.28 ? i : idx),
        0,
      );
      const headline = smooth((y - 0.05) / 0.19);
      if (active !== lastChapter) {
        links.forEach((link, i) => {
          link.classList.toggle("active", i === active);
          if (i === active) link.setAttribute("aria-current", "step");
          else link.removeAttribute("aria-current");
        });
        lastChapter = active;
      }
      root.classList.toggle("paper", paper);
      root.classList.toggle("at-start", y < 0.15);
      root.classList.toggle("past-story", current > end.offsetTop - h * 0.35);
      viewport.style.opacity = visible ? "1" : "0";
      navigation.inert = !visible || current > end.offsetTop - h * 0.35 || y < 0.15;
      if (y < 3 || !hero.dataset.initialized) {
        hero.dataset.initialized = "true";
        hero.style.setProperty("--intro", String(headline));
        hero.style.setProperty("--hero-opacity", String(1 - smooth((y - 0.96) / 0.19)));
        opening.inert = headline > 0.5;
        intro.inert = headline <= 0.5;
        demand.style.opacity = String(smooth((y - 1.15) / 0.22) * (1 - smooth((y - 2.21) / 0.45)));
      }
      if ((portfolio > -0.18 && portfolio < 1.22) || !proof.dataset.initialized) {
        proof.dataset.initialized = "true";
        const progress = Math.min(
          projects.length - 1,
          clamp(portfolio) * (projects.length + 0.55) - 0.85,
        );
        const selected = Math.max(0, Math.min(projects.length - 1, Math.round(progress)));
        projects.forEach((project, i) => {
          const distance = i - progress;
          const near = animateScene ? Math.abs(distance) <= 1.7 : i === selected;
          project.inert = i !== selected;
          project.hidden = !near;
          if (!near) return;
          const x = animateScene ? distance * (compact.matches ? 112 : 74) : 0;
          const angle = animateScene
            ? -distance * (compact.matches ? 14 : 30) + (compact.matches ? 0 : 9)
            : 0;
          const depth = animateScene ? -Math.abs(distance) * (compact.matches ? 100 : 270) : 0;
          project.style.setProperty("--shift", x + "vw");
          project.style.setProperty("--angle", angle + "deg");
          project.style.setProperty("--depth", depth + "px");
          project.style.setProperty(
            "--copy",
            String(
              i === selected
                ? animateScene
                  ? 1 - smooth((Math.abs(distance) - 0.41) / 0.22)
                  : 1
                : 0,
            ),
          );
        });
      }
      if (animateScene && servicesPhase > 0 && visible) {
        for (const feature of features) {
          const phase = smooth(
            (current - feature.offsetTop + h * 0.35) / Math.max(1, feature.offsetHeight - h * 0.45),
          );
          feature.style.setProperty("--turn", phase * 30 + "deg");
          feature.style.setProperty("--distance", Math.sin(phase * Math.PI) * 48 + "px");
        }
      }
      if (scene && visible && !paper) {
        const elapsed = (time - start) / 1000;
        const openingPhase = skipIntro || y > 0.05 ? 1 : smooth((elapsed - 0.12) / 2.3);
        scene.update({
          y,
          pointerX,
          pointerY,
          portfolio: clamp(portfolio),
          opening: openingPhase,
          elapsed,
          exit,
          services: servicesPhase,
        });
        if (current === target && y < 0.12 && elapsed < 9)
          timer = window.setTimeout(schedule, openingPhase < 1 ? 0 : 55);
      }
      if (current !== target) schedule();
    };
    const scroll = () => {
      target = window.scrollY;
      schedule();
    };
    const resize = () => {
      scene?.resize();
      scroll();
    };
    const pointer = (event: PointerEvent) => {
      if (!animateScene || event.pointerType !== "mouse" || current > position.offsetTop) return;
      pointerX = event.clientX / innerWidth - 0.5;
      pointerY = event.clientY / innerHeight - 0.5;
      schedule();
    };
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.04 },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    root.classList.add("effects-ready");
    if (animateScene && !skipIntro) root.classList.add("play-intro");
    const boot = async () => {
      if (!animateScene || !canvas.current) return;
      try {
        const { createScene } = await import("./scene");
        if (disposed || !canvas.current) return;
        scene = createScene(canvas.current, schedule);
        start = performance.now();
        root.classList.add("has-webgl", "intro-played");
        schedule();
      } catch {
        if (!disposed) root.classList.remove("has-webgl", "play-intro");
      }
    };
    void boot();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      scene?.dispose();
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", schedule);
      root.classList.remove(
        "effects-ready",
        "has-webgl",
        "at-start",
        "paper",
        "past-story",
        "play-intro",
      );
    };
  }, [paused, reduced]);
  return (
    <>
      <div className="scene-stage" ref={stage} aria-hidden="true">
        <div className="scene-grid" />
        <div className="fallback-cross">
          <div />
          <div />
        </div>
        <div className="fallback-word">XERO</div>
        <canvas ref={canvas} />
        <div className="scene-vignette" />
      </div>
      <div className="construction" aria-hidden="true">
        <svg viewBox="0 0 1000 700" fill="none" stroke="currentColor" strokeWidth="1">
          <g strokeDasharray="4 5">
            <circle cx="500" cy="350" r="240" />
            <circle cx="500" cy="350" r="118" />
            <path d="M295 87v526M705 87v526M500 141v418" />
          </g>
          <path d="M0 140h1000M0 263h1000M0 320h1000M0 378h1000M0 435h1000M0 560h1000M0 569h1000" />
          <path d="m75 -20 850 740M65 -20l850 740M85 -20l850 740M75 720l850-740M65 720l850-740M85 720l850-740" />
        </svg>
        <span>Web development &amp; SEO for service businesses.</span>
      </div>
      <nav ref={nav} className="chapter-nav" aria-label="Experience chapters">
        {chapters.map(([label, id]) => (
          <a href={`#${id}`} key={id} aria-label={label}>
            <span />
            {label}
            <i />
          </a>
        ))}
      </nav>
      {!reduced && (
        <button
          className="motion-toggle"
          aria-label={paused ? "Enable animation" : "Reduce animation"}
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            {paused ? <path d="m5 3 8 5-8 5z" /> : <path d="M5 3v10M11 3v10" />}
          </svg>
          <span className="motion-label">{paused ? "ENABLE MOTION" : "PAUSE MOTION"}</span>
        </button>
      )}
    </>
  );
}
