"use client";
import { useEffect } from "react";
import { sectionTarget } from "../lib/pager.mjs";
// One wheel gesture or arrow key moves one section. Touch scrolls normally.
export function Pager() {
  useEffect(() => {
    let consumed = false;
    let idle: ReturnType<typeof setTimeout>;
    const move = (direction: number) => {
      const header = document.querySelector("header")!.offsetHeight;
      const sections = [
        ...document.querySelectorAll<HTMLElement>(".pages > section"),
      ].map((x) => ({ top: x.offsetTop - header, height: x.offsetHeight }));
      const top = sectionTarget(
        sections,
        scrollY,
        innerHeight - header,
        direction,
      );
      // Smoothness comes from scroll-behavior in CSS, which respects reduced motion.
      if (top !== null) scrollTo({ top });
      return top !== null;
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      clearTimeout(idle);
      idle = setTimeout(() => (consumed = false), 180);
      if (consumed) return e.preventDefault();
      if (Math.abs(e.deltaY) < 4) return;
      if (move(Math.sign(e.deltaY))) {
        e.preventDefault();
        consumed = true;
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      if (e.repeat || move(e.key === "ArrowDown" ? 1 : -1)) e.preventDefault();
    };
    addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", key);
    return () => {
      clearTimeout(idle);
      removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
    };
  }, []);
  return null;
}
