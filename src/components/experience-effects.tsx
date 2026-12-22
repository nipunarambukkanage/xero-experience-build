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

export default function ExperienceEffects() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState(true);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let scene: Awaited<ReturnType<(typeof import("./scene"))["createScene"]>> | undefined;
    let frame = 0,
      target = window.scrollY,
      current = target,
      pointerX = 0,
      pointerY = 0;
    const chapterElements = chapters.map(([, id]) => document.getElementById(id));
    const end = document.getElementById("cognexa");
    const projects = [...document.querySelectorAll<HTMLElement>(".project-step")];
    let moving = !reduced.matches;
    let previousFrame = performance.now();
    const animate = (time: number) => {
      frame = 0;
      const smoothing = 1 - Math.exp(-Math.min(time - previousFrame, 64) / 90);
      previousFrame = time;
      current = moving ? current + (target - current) * smoothing : target;
      if (Math.abs(target - current) < 0.25) current = target;
      const h = window.innerHeight;
      const proof = document.getElementById("proof");
      const progress = Math.max(0, (current - (proof?.offsetTop || 0)) / h);
      stage.current?.style.setProperty("--scene-turn", `${progress * 17 - 20}deg`);
      stage.current?.style.setProperty("--scene-shift", `${Math.sin(progress * 0.25) * 12}px`);
      const visible = current < (end?.offsetTop || Infinity) - h * 0.15;
      if (stage.current) stage.current.style.opacity = visible ? "1" : "0";
      if (nav.current) {
        nav.current.style.opacity = visible ? "1" : "0";
        nav.current.style.pointerEvents = visible ? "auto" : "none";
      }
      let active = 0;
      chapterElements.forEach((el, i) => {
        if (el && current >= el.offsetTop - h * 0.4) active = i;
      });
      nav.current?.querySelectorAll<HTMLAnchorElement>("a").forEach((a, i) => {
        a.classList.toggle("active", i === active);
        if (i === active) a.setAttribute("aria-current", "step");
        else a.removeAttribute("aria-current");
      });
      if (moving)
        projects.forEach((project) => {
          const rect = project.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > h) return;
          const phase = Math.max(
            0,
            Math.min(1, (current - project.offsetTop) / Math.max(1, project.offsetHeight - h)),
          );
          const preview = project.querySelector<HTMLElement>(".project-preview");
          const mobile = window.innerWidth < 700;
          preview?.style.setProperty(
            "--card-turn",
            `${mobile ? -7 + phase * 13 : -24 + phase * 38}deg`,
          );
          preview?.style.setProperty(
            "--card-roll",
            `${mobile ? -1 + phase * 2 : 2 - phase * 4}deg`,
          );
          preview?.style.setProperty("--card-x", `${mobile ? 0 : 10 - phase * 18}%`);
          preview?.style.setProperty("--card-z", `${Math.sin(phase * Math.PI) * 60}px`);
        });
      scene?.update(current, pointerX, pointerY);
      if (current !== target) frame = requestAnimationFrame(animate);
    };
    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(animate);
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
      if (!moving || event.pointerType !== "mouse") return;
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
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
      { threshold: 0.08 },
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    document.documentElement.classList.add("effects-ready");
    const boot = async () => {
      if (!moving || !canvas.current) return;
      try {
        const { createScene } = await import("./scene");
        if (disposed || !canvas.current) return;
        scene = createScene(canvas.current);
        document.documentElement.classList.add("has-webgl");
        schedule();
      } catch {
        document.documentElement.classList.remove("has-webgl");
      }
    };
    void boot();
    const change = () => {
      moving = !reduced.matches;
      current = target;
      if (!moving) {
        scene?.dispose();
        scene = undefined;
        document.documentElement.classList.remove("has-webgl");
      } else void boot();
      schedule();
    };
    reduced.addEventListener("change", change);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    const motionChange = (event: Event) => {
      moving = (event as CustomEvent<boolean>).detail && !reduced.matches;
      current = target;
      if (!moving) {
        scene?.dispose();
        scene = undefined;
        document.documentElement.classList.remove("has-webgl");
      } else if (!scene) void boot();
      schedule();
    };
    window.addEventListener("experience-motion", motionChange);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      scene?.dispose();
      observer.disconnect();
      reduced.removeEventListener("change", change);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("experience-motion", motionChange);
      document.documentElement.classList.remove("effects-ready", "has-webgl");
    };
  }, []);
  const toggleMotion = () => {
    setMotion(!motion);
    window.dispatchEvent(new CustomEvent("experience-motion", { detail: !motion }));
  };
  return (
    <>
      <div className="scene-stage" ref={stage} aria-hidden="true">
        <div className="scene-grid" />
        <div className="scene-type">
          WORKS WORKS WORKS
          <br />
          POSITION XERO
          <br />
          WORKS WORKS WORKS
          <br />
          POSITION ZERO
          <br />
          WORKS WORKS WORKS
        </div>
        <div className="fallback-cross">
          <div />
          <div />
        </div>
        <canvas ref={canvas} />
        <svg className="blueprint" viewBox="0 0 1000 1000" fill="none">
          <g stroke="currentColor" strokeWidth="0.7">
            <circle cx="500" cy="500" r="360" strokeDasharray="3 5" />
            <circle cx="500" cy="500" r="185" strokeDasharray="3 5" />
            <path
              d="M0 145h1000M0 350h1000M0 500h1000M0 650h1000M0 855h1000M185 0v1000M500 0v1000M815 0v1000"
              opacity=".4"
            />
            <path
              d="m135 140 730 720M120 140l730 720M135 125l730 720M135 860l730-720M120 860l730-720M135 875l730-720"
              opacity=".5"
            />
            <path d="M180 165h195L500 290l125-125h195v195L695 500l125 140v195H625L500 710 375 835H180V640l125-140-125-140z" />
          </g>
        </svg>
        <div className="scene-vignette" />
      </div>
      <nav ref={nav} className="chapter-nav" aria-label="Experience chapters">
        {chapters.map(([label, id]) => (
          <a href={`#${id}`} key={id}>
            <span />
            {label}
            <i />
          </a>
        ))}
      </nav>
      <button
        className="motion-toggle"
        aria-label={motion ? "Reduce animation" : "Enable animation"}
        aria-pressed={!motion}
        onClick={toggleMotion}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          {motion ? <path d="M5 3v10M11 3v10" /> : <path d="m5 3 8 5-8 5z" />}
        </svg>
        <span className="motion-label">{motion ? "PAUSE MOTION" : "ENABLE MOTION"}</span>
      </button>
    </>
  );
}
