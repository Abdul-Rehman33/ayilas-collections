import { Link } from "react-router-dom";
import "./PromotionalBanner.css";

/*
  Banner content kept separate from the markup.
  Put your image in: public/images/promo/
  - image:         wide photo (about 1920x800, WebP or JPG, under ~250 KB)
  - imageMobile:   optional portrait crop (about 800x1000) for screens <= 768px
  - imagePosition: optional CSS object-position, e.g. "center 25%", to keep
                   faces in view when the photo is cropped
*/
const DEFAULT_BANNER = {
  image: "/images/promo/promo-banner.jpg",
  imageMobile: "",
  imagePosition: "center",
  alt: "Children wearing stylish, colourful outfits together",
  heading: "Style Made for Little Stars",
  description:
    "Explore adorable outfits designed to make every little moment special.",
  cta: { label: "Explore Collection", to: "/shop" },
};

/**
 * PromotionalBanner
 * @param {object} banner – { image, imageMobile, imagePosition, alt,
 *                            heading, description, cta: { label, to } }
 */
function PromotionalBanner({ banner = DEFAULT_BANNER }) {
  const { image, imageMobile, imagePosition, alt, heading, description, cta } =
    banner;

  return (
    <section className="promo" aria-labelledby="promo-heading">
      <picture className="promo__media">
        {imageMobile && (
          <source media="(max-width: 768px)" srcSet={imageMobile} />
        )}
        <img
          className="promo__image"
          src={image}
          alt={alt}
          style={imagePosition ? { objectPosition: imagePosition } : undefined}
          loading="lazy"
          decoding="async"
        />
      </picture>

      <div className="promo__overlay" aria-hidden="true" />

      <div className="promo__content">
        <h2 id="promo-heading" className="promo__heading">
          {heading}
        </h2>
        <p className="promo__text">{description}</p>
        <Link to={cta.to} className="promo__cta">
          {cta.label}
        </Link>
      </div>
    </section>
  );
}

export default PromotionalBanner;