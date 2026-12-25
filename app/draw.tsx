"use client";
import { useEffect } from "react";
// One line runs down every page and darkens as far as you have scrolled.
export function Draw() {
  useEffect(() => {
    const main = document.querySelector("main")!;
    const draw = () => {
      const top = main.getBoundingClientRect().top;
      const stops = main.querySelectorAll(
        "h1, h2, .project .title, .feature h3, .rows > li",
      );
      const middle = (el: Element) =>
        el.getBoundingClientRect().top -
        top +
        parseFloat(getComputedStyle(el).lineHeight) / 2;
      const from = middle(stops[0]);
      const length = middle(stops[stops.length - 1]) - from;
      const end = scrollY + innerHeight >= document.body.scrollHeight - 2;
      const seen = end ? length : innerHeight * 0.6 - top - from;
      main.style.setProperty("--from", from + "px");
      main.style.setProperty("--length", length + "px");
      main.style.setProperty(
        "--seen",
        Math.min(length, Math.max(0, seen)) + "px",
      );
    };
    // Only scrolling moves the line. Opening a page shows it in place.
    const scroll = () => {
      main.classList.add("moving");
      draw();
    };
    // Also runs once at the start.
    const resize = new ResizeObserver(draw);
    resize.observe(main);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      resize.disconnect();
      removeEventListener("scroll", scroll);
    };
  }, []);
  return null;
}
