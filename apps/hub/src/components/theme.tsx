"use client";

import { Moon, Sun } from "lucide-react";

/**
 * The choice is stored as "theme", the same key Docs & PDF and QR Forge use,
 * so it carries over between them. Without a choice the device setting decides.
 */
const STORAGE_KEY = "theme";

/** Runs before the first paint, so the page never flashes in the wrong colours. */
const APPLY_THEME = `(function(){
var device=matchMedia("(prefers-color-scheme: dark)");
function apply(){
  var choice=null;
  try{choice=localStorage.getItem("${STORAGE_KEY}")}catch(e){}
  var dark=choice==="dark"||(choice!=="light"&&device.matches);
  document.documentElement.classList.toggle("dark",dark);
}
apply();
device.addEventListener("change",apply);
addEventListener("storage",apply);
addEventListener("pageshow",apply);
})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: APPLY_THEME }} />;
}

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage can be blocked; the theme still changes for this page
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="grid h-11 w-11 shrink-0 place-items-center border-2 border-ink hover:bg-ink hover:text-paper"
    >
      {/* CSS picks the icon and label, so the server needs no knowledge of the theme */}
      <Moon aria-hidden="true" className="h-5 w-5 dark:hidden" />
      <Sun aria-hidden="true" className="hidden h-5 w-5 dark:block" />
      <span className="sr-only">
        <span className="dark:hidden">Switch to dark mode</span>
        <span className="hidden dark:inline">Switch to light mode</span>
      </span>
    </button>
  );
}
