import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "./HeroSlider.css";

/*
  Put your images in: public/images/hero/
  - image:        required, wide photo (about 1920x900, WebP or JPG, under ~250 KB)
  - imageMobile:  optional, portrait crop (about 800x1000) used on screens <= 768px
  - imagePosition: optional CSS object-position, e.g. "center 30%", to keep faces in view
  - theme: "light" = white text on a dark overlay, "dark" = black text on a white overlay
*/
const DEFAULT_SLIDES = [
  {
    id: "little-styles",
    image: "/images/hero/hero-1.jpg",
    alt: "Two smiling children in colourful casual outfits outdoors",
    heading: "Little Styles, Big Smiles",
    description:
      "Discover comfortable and stylish outfits for every little adventure.",
    cta: { label: "Shop Now", to: "/shop" },
    theme: "light",
  },
  {
    id: "everyday-comfort",
    image: "/images/hero/hero-2.jpg",
    alt: "Children playing in soft, comfortable everyday clothing",
    heading: "Everyday Comfort",
    description:
      "Beautiful outfits designed for comfort and everyday moments.",
    cta: { label: "Explore Collection", to: "/new-arrivals" },
    theme: "light",
  },
  {
    id: "special-days",
    image: "/images/hero/hero-3.jpg",
    alt: "Children dressed in elegant outfits for a special occasion",
    heading: "Style Their Special Days",
    description: "Find the perfect outfits for every special occasion.",
    cta: { label: "Discover More", to: "/shop" },
    theme: "light",
  },
];

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50; // px

/**
 * HeroSlider
 * @param {Array}  slides   – slide objects (see DEFAULT_SLIDES for the shape)
 * @param {number} interval – autoplay delay in ms (default 5000)
 */
function HeroSlider({ slides = DEFAULT_SLIDES, interval = AUTOPLAY_MS }) {
  const total = slides.length;

  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const touchStart = useRef(null);

  const paused = hovered || focused || reducedMotion || total < 2;

  const goTo = useCallback(
    (index) => setCurrent(((index % total) + total) % total),
    [total]
  );
  const next = useCallback(() => setCurrent((i) => (i + 1) % total), [total]);
  const prev = useCallback(
    () => setCurrent((i) => (i - 1 + total) % total),
    [total]
  );

  /*
    Autoplay: one timeout per slide. Changing `current` (by timer, arrow,
    dot or swipe) re-runs this effect, which clears the old timer and starts
    a fresh full-length one – that is how autoplay "restarts after interaction".
    While paused (hover / keyboard focus) no timer exists at all.
  */
  useEffect(() => {
    if (paused) return undefined;
    const id = setTimeout(next, interval);
    return () => clearTimeout(id);
  }, [current, paused, interval, next]);

  /* ---------- Pause handlers ---------- */

  // Only real mice pause the slider; touch taps must not leave it stuck.
  const handlePointerEnter = (e) => {
    if (e.pointerType === "mouse") setHovered(true);
  };
  const handlePointerLeave = (e) => {
    if (e.pointerType === "mouse") setHovered(false);
  };

  // Pause for keyboard users only (a mouse click on an arrow should not freeze autoplay).
  const handleFocus = (e) => {
    if (e.target.matches(":focus-visible")) setFocused(true);
  };
  const handleBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  /* ---------- Swipe ---------- */

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;

    // Horizontal swipes only, so vertical page scrolling is untouched.
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  if (total === 0) return null;

  const activeTheme = slides[current].theme || "light";

  return (
    <section
      className={`hero hero--${activeTheme}`}
      style={{ "--hero-interval": `${interval}ms` }}
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="hero__track" aria-live={paused ? "polite" : "off"}>
        {slides.map((slide, index) => {
          const isActive = index === current;
          return (
            <article
              key={slide.id}
              className={`hero__slide hero__slide--${slide.theme || "light"}${
                isActive ? " hero__slide--active" : ""
              }`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${total}`}
              aria-hidden={!isActive}
            >
              <picture className="hero__media">
                {slide.imageMobile && (
                  <source media="(max-width: 768px)" srcSet={slide.imageMobile} />
                )}
                <img
                  className="hero__image"
                  src={slide.image}
                  alt={slide.alt}
                  style={
                    slide.imagePosition
                      ? { objectPosition: slide.imagePosition }
                      : undefined
                  }
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                />
              </picture>

              <div className="hero__overlay" aria-hidden="true" />

              <div className="hero__content">
                <div className="hero__content-inner">
                  <h2 className="hero__heading">{slide.heading}</h2>
                  <p className="hero__text">{slide.description}</p>
                  <Link
                    to={slide.cta.to}
                    className="hero__cta"
                    tabIndex={isActive ? 0 : -1}
                  >
                    {slide.cta.label}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Dots with autoplay progress */}
      <div className="hero__dots" role="group" aria-label="Choose slide">
        {slides.map((slide, index) => {
          const isActive = index === current;
          return (
            <button
              key={slide.id}
              type="button"
              className={`hero__dot${isActive ? " hero__dot--active" : ""}`}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={isActive ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              <span className="hero__dot-track" aria-hidden="true">
                <span
                  className={`hero__dot-fill${
                    isActive && !paused ? " hero__dot-fill--running" : ""
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Arrows – desktop only (mobile uses swipe + dots) */}
      <div className="hero__arrows">
        <button
          type="button"
          className="hero__arrow"
          aria-label="Previous slide"
          onClick={prev}
        >
          <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="hero__arrow"
          aria-label="Next slide"
          onClick={next}
        >
          <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default HeroSlider;