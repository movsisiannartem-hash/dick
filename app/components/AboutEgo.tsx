"use client";

import { useEffect, useRef } from "react";
import "./about-ego.css";

export function AboutEgo() {
  const composition = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const block = composition.current;
    const heading = block?.querySelector("h2");
    if (!block || !heading || block.dataset.reveal || !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const top = block.getBoundingClientRect().top;
    if (top < (window.visualViewport?.height ?? window.innerHeight)) return;

    // Let the heading reach the viewport before it starts rising, even when it sits below the frame's top.
    const lead = Math.ceil(heading.getBoundingClientRect().top - top) + 24;
    block.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      block.dataset.reveal = "shown";
      observer.disconnect();
    }, { rootMargin: `0px 0px -${lead}px` });
    observer.observe(block);
    return () => {
      observer.disconnect();
      if (block.dataset.reveal === "pending") delete block.dataset.reveal;
    };
  }, []);

  return (
    <section id="about" className="about-ego" tabIndex={-1} aria-labelledby="about-ego-title">
      <div className="about-ego-inner" ref={composition}>
        <div className="about-ego-copy">
          <h2 id="about-ego-title">О бренде</h2>
          <p>Здесь будет основной текст о бренде.</p>
          <p>Здесь будет дополнительный текст о бренде.</p>
        </div>
        <div className="about-ego-photo">Здесь будет фото</div>
      </div>
    </section>
  );
}
