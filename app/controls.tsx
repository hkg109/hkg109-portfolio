"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
export function Header({ name }: { name: string }) {
  const path = usePathname();
  return (
    <header>
      <a href="/">{name || "Portfolio"}</a>
      <nav aria-label="Main">
        {Object.entries({
          Projects: "/projects",
          Profile: "/about",
          Resume: "/resume",
          Contact: "/contact",
        }).map(([name, href]) => (
          <a
            key={name}
            href={href}
            aria-current={path.startsWith(href) ? "page" : undefined}
          >
            {name}
          </a>
        ))}
        <button
          aria-label="Toggle dark mode"
          title="Toggle dark mode"
          onClick={() => {
            localStorage.theme = document.body.classList.toggle("dark")
              ? "dark"
              : "light";
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path
              className="moon"
              d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.500Z"
            />
            <g className="sun">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.500v2M12 19.500v2M2.5 12h2M19.5 12h2M5.3 5.300l1.4 1.400M17.3 17.300l1.4 1.400M5.3 18.700l1.4-1.400M17.3 6.700l1.4-1.4" />
            </g>
          </svg>
        </button>
      </nav>
    </header>
  );
}
export function SavePdf() {
  return (
    <button className="button" onClick={() => print()}>
      <span className="roll">
        <span data-text="Save as PDF">Save as PDF</span>
      </span>
    </button>
  );
}
export function Copy({ email }: { email: string }) {
  const [msg, set] = useState("");
  return (
    <>
      <button
        className="link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            set("Email copied");
          } catch {
            set("주소를 직접 선택해 복사해 주세요.");
          }
          setTimeout(() => set(""), 2500);
        }}
      >
        Copy email
      </button>
      {msg && (
        <div role="status" id="toast">
          {msg}
        </div>
      )}
    </>
  );
}
