"use client";
import { useState, useEffect } from "react";
export function Header({
  name,
  projects,
  about,
  contact,
  resume,
}: {
  name: string;
  projects: boolean;
  about: boolean;
  contact: boolean;
  resume: string;
}) {
  const [open, toggle] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("dark", localStorage.theme === "dark");
  }, []);
  return (
    <header>
      <div className="wrap">
        <a className="logo" href="/">
          {name || "Portfolio"}
        </a>
        <button id="menu" aria-expanded={open} onClick={() => toggle(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav className={open ? "open" : ""} onClick={() => toggle(false)}>
          {projects && <a href="/#projects">Projects</a>}
          {about && <a href="/#about">About</a>}
          {contact && <a href="/#contact">Contact</a>}
          {resume && (
            <a href={resume} target="_blank" rel="noreferrer">
              Resume ↗
            </a>
          )}
          {!projects && !about && !contact && !resume && (
            <a href="/admin">관리자 로그인</a>
          )}
        </nav>
        <button
          id="mode"
          aria-label="테마 변경"
          onClick={() => {
            localStorage.theme = document.body.classList.toggle("dark")
              ? "dark"
              : "light";
          }}
        >
          ◐
        </button>
      </div>
    </header>
  );
}
export function Copy({ email }: { email: string }) {
  const [msg, set] = useState("");
  return (
    <>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            set("이메일을 복사했습니다.");
          } catch {
            set("주소를 직접 선택해 복사해 주세요.");
          }
          setTimeout(() => set(""), 2500);
        }}
      >
        이메일 복사
      </button>
      {msg && (
        <div role="status" id="toast">
          {msg}
        </div>
      )}
    </>
  );
}
