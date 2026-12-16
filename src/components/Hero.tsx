"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { assetSrc } from "@/lib/asset";

const slides = [1, 2, 3, 4, 5];

export function Hero({ prevLabel, nextLabel }: { prevLabel: string; nextLabel: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef(0);

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  function go(next: number) {
    setIndex((next + slides.length) % slides.length);
  }

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(event) => {
        startX.current = event.changedTouches[0]?.clientX || 0;
        setPaused(true);
      }}
      onTouchEnd={(event) => {
        const delta = (event.changedTouches[0]?.clientX || 0) - startX.current;
        if (delta > 48) go(index - 1);
        else if (delta < -48) go(index + 1);
        setPaused(false);
      }}
    >
      <div className="hero__viewport">
        <div className="hero__track" style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}>
          {slides.map((slide, slideIndex) => (
            <div className="hero__slide" key={slide} aria-hidden={slideIndex === index ? undefined : true}>
              <picture>
                <source media="(max-width: 767px)" srcSet={assetSrc(`/hero/${slide}-m.jpg`)} />
                <img src={assetSrc(`/hero/${slide}.jpg`)} alt="" />
              </picture>
            </div>
          ))}
        </div>
      </div>
      <div className="hero__nav">
        <button type="button" className="hero__arrow" aria-label={prevLabel} onClick={() => go(index - 1)}>
          <Icon name="chevron" size={18} />
        </button>
        <button type="button" className="hero__arrow hero__arrow--next" aria-label={nextLabel} onClick={() => go(index + 1)}>
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <div className="hero__dots">
        {slides.map((id, dot) => (
          <button key={id} type="button" className={dot === index ? "is-on" : ""} aria-label={`${dot + 1}`} aria-current={dot === index ? "true" : undefined} onClick={() => go(dot)} />
        ))}
      </div>
    </section>
  );
}
