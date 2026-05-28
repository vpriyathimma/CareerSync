"use client";

import React from "react";

export default function ScrollToFeaturesButton({ className = "" }: { className?: string }) {
  function handleClick() {
    const el = document.getElementById("features");
    if (!el) return;

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.scrollIntoView({ behavior: "auto", block: "center" });
      return;
    }

    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full border border-white/12 bg-transparent px-6 py-3 text-base font-semibold text-white transition-transform transform-gpu hover:scale-[1.03] hover:bg-white/4 focus:outline-none focus:ring-2 focus:ring-sky-400/20 ${className}`}
      aria-controls="features"
      aria-label="Scroll to features"
    >
      See what it covers
    </button>
  );
}
