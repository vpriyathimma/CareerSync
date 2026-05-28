"use client";

import React, { useEffect, useRef, useState } from "react";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  rootMargin?: string;
  threshold?: number;
};

export default function Reveal({ children, className = "", rootMargin = "-10% 0px", threshold = 0.15 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin, threshold }
    );

    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [rootMargin, threshold]);

  return (
    <div ref={ref} className={`${className} ${visible ? "opacity-100 animate-fade-up" : "opacity-0 translate-y-2"}`}>
      {children}
    </div>
  );
}
