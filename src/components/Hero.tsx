"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { assetSrc } from "@/lib/asset";

const slides = [1, 2, 3, 4, 5];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[index];

  return (
    <section className="hero" aria-roledescription="carousel">
      <picture>
        <source media="(max-width: 767px)" srcSet={assetSrc(`/hero/${slide}-m.jpg`)} />
        <img src={assetSrc(`/hero/${slide}.jpg`)} alt="" />
      </picture>
      <div className="hero__nav">
        <button type="button" className="hero__arrow" aria-label="Previous" onClick={() => setIndex((current) => (current + slides.length - 1) % slides.length)}>
          <Icon name="chevron" size={18} />
        </button>
        <button type="button" className="hero__arrow hero__arrow--next" aria-label="Next" onClick={() => setIndex((current) => (current + 1) % slides.length)}>
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <div className="hero__dots">
        {slides.map((id, dot) => (
          <button key={id} type="button" className={dot === index ? "is-on" : ""} aria-label={`${dot + 1}`} onClick={() => setIndex(dot)} />
        ))}
      </div>
    </section>
  );
}
