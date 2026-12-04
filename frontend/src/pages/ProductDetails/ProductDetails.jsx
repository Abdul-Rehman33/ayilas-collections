import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import "./ProductDetails.css";

/* ------------------------------------------------------------------
   PRODUCT DATA (kept separate from the markup)
   Same structure as the Shop page, plus a few detail fields. Later,
   fetch ONE product from your Express API by slug
   (e.g. GET /api/products/:slug), or pass fetched products through the
   `products` prop, and delete SAMPLE_PRODUCTS.

   {
     _id, slug, name, price (PKR), image, alt,
     categories:   string[]  – "boys" | "girls" | "casual-wear" | "party-wear"
     sizes:        number[]  – AVAILABLE sizes (years), any of 5–12
     isNew, isBestSeller: boolean
     inStock:      boolean   – availability status
     description:  string
     fabric:       string
     images?:      string[]  – optional gallery; if missing, the gallery is
                               built from `image` (see buildGallery below)
     care?:        string[]  – optional; defaults to DEFAULT_CARE
   }

   This list covers the Shop products AND the homepage products, so every
   card that links to /product/<slug> opens a real page.
------------------------------------------------------------------- */
const CATEGORY_LABELS = {
  boys: "Boys Collection",
  girls: "Girls Collection",
  "casual-wear": "Casual Wear",
  "party-wear": "Party Wear",
};

const ALL_SIZES = [5, 6, 7, 8, 9, 10, 11, 12];
const MAX_QUANTITY = 10;

// Sample care text – replace with each product’s real care label.
const DEFAULT_CARE = [
  "Machine wash cold with similar colours.",
  "Do not bleach.",
  "Tumble dry low or line dry.",
  "Iron on low heat if needed.",
];

const DEFAULT_REVIEWS = [
  {
    id: "r1",
    author: "Ayesha K.",
    rating: 5,
    date: "Nov 18, 2026",
    comment:
      "Very soft fabric and clean stitching. My son wore it all day without any discomfort and it washed really well.",
  },
  {
    id: "r2",
    author: "Usman R.",
    rating: 5,
    date: "Nov 09, 2026",
    comment:
      "True to age sizing and looks even nicer in person. Delivery was quick and neatly packed.",
  },
  {
    id: "r3",
    author: "Sana M.",
    rating: 4,
    date: "Oct 27, 2026",
    comment:
      "Great everyday quality for kids. Colour stayed bright after washing; would definitely order again.",
  },
];

const VIEW_LABELS = ["Front View", "Detail View", "Back View"];

const makePlaceholderImage = (title, viewIndex) => {
  const view = VIEW_LABELS[viewIndex] ?? `View ${viewIndex + 1}`;
  const safeTitle = String(title).replace(/[&<>"]/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
    <rect width="800" height="1000" fill="#f3f3f3"/>
    <rect x="44" y="44" width="712" height="912" fill="none" stroke="#dcdcdc" stroke-width="2"/>
    <text x="400" y="472" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#111111">${safeTitle}</text>
    <text x="400" y="520" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" letter-spacing="3" fill="#6b6b6b">${view.toUpperCase()}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const ALL = [5, 6, 7, 8, 9, 10, 11, 12];

const SAMPLE_PRODUCTS = [
  /* ---- Shop page products ---- */
  { _id: "s1", slug: "boys-checked-cotton-shirt", name: "Boys Checked Cotton Shirt", price: 2150, image: "/images/shop/boys-checked-shirt.jpg", alt: "Boy wearing a blue checked cotton shirt", categories: ["boys", "casual-wear"], sizes: ALL, isNew: true, isBestSeller: false, inStock: true, sold: 142, fabric: "Cotton", description: "A classic checked shirt with a relaxed fit, made for school days, family visits and everything in between." },
  { _id: "s2", slug: "boys-slim-fit-chinos", name: "Boys Slim Fit Chinos", price: 2750, image: "/images/shop/boys-chinos.jpg", alt: "Boy wearing beige slim fit chino trousers", categories: ["boys", "casual-wear"], sizes: [6, 7, 8, 9, 10, 11, 12], isNew: false, isBestSeller: false, inStock: true, sold: 98, fabric: "Cotton blend", description: "Neat slim fit chinos with an easy waist, a smart everyday choice that pairs with shirts and tees." },
  { _id: "s3", slug: "boys-waistcoat-set", name: "Boys Waistcoat Set", price: 4950, image: "/images/shop/boys-waistcoat-set.jpg", alt: "Boy dressed in a grey waistcoat set with a white shirt", categories: ["boys", "party-wear"], sizes: [5, 6, 7, 8, 9, 10], isNew: true, isBestSeller: false, inStock: true, sold: 76, fabric: "Polyester blend", description: "A polished waistcoat set with shirt, ready for weddings, celebrations and special gatherings." },
  { _id: "s4", slug: "boys-cotton-shalwar-kameez", name: "Boys Cotton Shalwar Kameez", price: 3650, image: "/images/shop/boys-shalwar-kameez.jpg", alt: "Boy wearing a white cotton shalwar kameez", categories: ["boys", "party-wear"], sizes: ALL, isNew: false, isBestSeller: true, inStock: true, sold: 215, fabric: "Cotton", description: "A comfortable cotton shalwar kameez with clean lines, suited to festive days and family occasions." },
  { _id: "s5", slug: "girls-ruffle-party-dress", name: "Girls Ruffle Party Dress", price: 4250, image: "/images/shop/girls-ruffle-dress.jpg", alt: "Girl wearing a layered ruffle party dress", categories: ["girls", "party-wear"], sizes: [5, 6, 7, 8, 9, 10, 11], isNew: true, isBestSeller: false, inStock: true, sold: 134, fabric: "Soft tulle with lining", description: "A layered ruffle dress with a soft lining, made for birthdays and special celebrations." },
  { _id: "s6", slug: "girls-cotton-printed-top", name: "Girls Cotton Printed Top", price: 1350, image: "/images/shop/girls-printed-top.jpg", alt: "Girl wearing a light cotton top with a small print", categories: ["girls", "casual-wear"], sizes: ALL, isNew: false, isBestSeller: true, inStock: true, sold: 248, fabric: "Cotton", description: "A light and breathable printed top that is easy to layer and easy to wear all day." },
  { _id: "s7", slug: "girls-denim-dungarees", name: "Girls Denim Dungarees", price: 3350, image: "/images/shop/girls-dungarees.jpg", alt: "Girl wearing blue denim dungarees over a white top", categories: ["girls", "casual-wear"], sizes: [5, 6, 7, 8, 9], isNew: false, isBestSeller: false, inStock: true, sold: 89, fabric: "Denim", description: "Playful denim dungarees with adjustable straps, great over a simple tee for park days." },
  { _id: "s8", slug: "girls-gharara-set", name: "Girls Gharara Set", price: 5450, image: "/images/shop/girls-gharara.jpg", alt: "Girl wearing an embroidered gharara set", categories: ["girls", "party-wear"], sizes: [6, 7, 8, 9, 10, 11, 12], isNew: false, isBestSeller: false, inStock: true, sold: 64, fabric: "Embroidered fabric", description: "An embroidered gharara set for festive occasions, with a flowing fit that is easy to move in." },
  { _id: "s9", slug: "boys-zip-up-sweatshirt", name: "Boys Zip-Up Sweatshirt", price: 2950, image: "/images/shop/boys-sweatshirt.jpg", alt: "Boy wearing a charcoal zip-up sweatshirt", categories: ["boys", "casual-wear"], sizes: ALL, isNew: false, isBestSeller: false, inStock: true, sold: 112, fabric: "Cotton fleece", description: "A cosy zip-up sweatshirt for cooler days, simple enough to wear with almost anything." },
  { _id: "s10", slug: "girls-pleated-skirt", name: "Girls Pleated Skirt", price: 1950, image: "/images/shop/girls-pleated-skirt.jpg", alt: "Girl wearing a navy pleated skirt", categories: ["girls", "casual-wear"], sizes: ALL, isNew: false, isBestSeller: false, inStock: true, sold: 91, fabric: "Poly-cotton", description: "A neat pleated skirt with an elastic waist, comfortable for school and for play." },
  { _id: "s11", slug: "girls-knit-cardigan", name: "Girls Knit Cardigan", price: 2850, image: "/images/shop/girls-cardigan.jpg", alt: "Girl wearing a cream knit cardigan with buttons", categories: ["girls", "casual-wear"], sizes: [5, 6, 7, 8, 9, 10], isNew: true, isBestSeller: false, inStock: true, sold: 73, fabric: "Soft knit", description: "A soft buttoned cardigan that adds a warm layer over dresses, tops and everyday outfits." },
  { _id: "s12", slug: "boys-formal-shirt-trouser-set", name: "Boys Formal Shirt and Trouser Set", price: 4450, image: "/images/shop/boys-formal-set.jpg", alt: "Boy dressed in a white formal shirt and black trousers", categories: ["boys", "party-wear"], sizes: [6, 7, 8, 9, 10, 11, 12], isNew: false, isBestSeller: true, inStock: true, sold: 187, fabric: "Cotton blend", description: "A crisp shirt and trouser set for formal events, put together as a matching pair." },

  /* ---- Homepage products (New Arrivals / Best Sellers) ---- */
  { _id: "p1", slug: "boys-cotton-polo-shirt", name: "Boys Cotton Polo Shirt", price: 1850, image: "/images/products/boys-polo.jpg", alt: "Boy wearing a navy cotton polo shirt", categories: ["boys", "casual-wear"], sizes: [5, 6, 7, 8, 9, 10, 11], isNew: true, isBestSeller: false, inStock: true, sold: 164, fabric: "Cotton", description: "A smart cotton polo with a soft collar, an easy everyday favourite for school and weekends." },
  { _id: "p2", slug: "girls-floral-summer-dress", name: "Girls Floral Summer Dress", price: 2950, image: "/images/products/girls-dress.jpg", alt: "Girl wearing a light floral summer dress", categories: ["girls", "casual-wear"], sizes: [5, 6, 7, 8, 9, 10], isNew: true, isBestSeller: false, inStock: true, sold: 129, fabric: "Light cotton", description: "A light floral dress with a relaxed shape, made for warm days and outdoor fun." },
  { _id: "p3", slug: "boys-denim-jacket", name: "Boys Classic Denim Jacket", price: 3450, image: "/images/products/boys-denim-jacket.jpg", alt: "Boy wearing a classic blue denim jacket", categories: ["boys", "casual-wear"], sizes: [6, 7, 8, 9, 10, 11, 12], isNew: true, isBestSeller: false, inStock: true, sold: 118, fabric: "Denim", description: "A classic denim jacket with button front, an easy layer that goes with nearly every outfit." },
  { _id: "p4", slug: "girls-embroidered-kurta-set", name: "Girls Embroidered Kurta Set", price: 3250, image: "/images/products/girls-kurta.jpg", alt: "Girl wearing an embroidered cotton kurta set", categories: ["girls", "party-wear"], sizes: ALL, isNew: true, isBestSeller: false, inStock: true, sold: 156, fabric: "Cotton", description: "An embroidered kurta set in soft cotton, comfortable enough for a full day of celebrations." },
  { _id: "b1", slug: "boys-cargo-joggers", name: "Boys Cargo Joggers", price: 2650, image: "/images/products/boys-joggers.jpg", alt: "Boy wearing olive cargo joggers and white sneakers", categories: ["boys", "casual-wear"], sizes: ALL, isNew: false, isBestSeller: true, inStock: true, sold: 230, fabric: "Cotton twill", description: "Relaxed cargo joggers with an elastic waist and roomy pockets, built for active days." },
  { _id: "b2", slug: "girls-cotton-frock", name: "Girls Cotton Frock", price: 2450, image: "/images/products/girls-frock.jpg", alt: "Girl wearing a soft cotton frock with short sleeves", categories: ["girls", "casual-wear"], sizes: [5, 6, 7, 8, 9, 10], isNew: false, isBestSeller: true, inStock: true, sold: 194, fabric: "Cotton", description: "A soft cotton frock with short sleeves and an easy fit, simple and comfortable all day." },
  { _id: "b3", slug: "kids-fleece-hoodie", name: "Kids Fleece Hoodie", price: 3150, image: "/images/products/kids-hoodie.jpg", alt: "Child wearing a grey fleece hoodie", categories: ["boys", "girls", "casual-wear"], sizes: [6, 7, 8, 9, 10, 11], isNew: false, isBestSeller: true, inStock: true, sold: 205, fabric: "Fleece", description: "A warm fleece hoodie with a roomy front pocket, made for chilly mornings and playtime." },
  { _id: "b4", slug: "boys-graphic-cotton-tshirt", name: "Boys Graphic Cotton T-Shirt", price: 1450, image: "/images/products/boys-tshirt.jpg", alt: "Boy wearing a white cotton t-shirt with a small graphic print", categories: ["boys", "casual-wear"], sizes: ALL, isNew: false, isBestSeller: true, inStock: true, sold: 276, fabric: "Cotton", description: "A soft cotton tee with a small graphic print, an everyday basic that keeps its shape." },
];

const formatPrice = (value) => `PKR ${Number(value).toLocaleString("en-US")}`;

/*
  If a product has no `images` array, build a gallery from the main image:
  boys-polo.jpg -> boys-polo.jpg, boys-polo-2.jpg, boys-polo-3.jpg.
  Images that don't exist are skipped automatically (see ProductView).
*/
const buildGallery = (image) => [
  image,
  image.replace(/\.(jpe?g|png|webp)$/i, "-2.$1"),
  image.replace(/\.(jpe?g|png|webp)$/i, "-3.$1"),
];

function StarRating({ rating, size = 15 }) {
  return (
    <span className="pd__stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={1.75}
          fill={star <= Math.round(rating) ? "currentColor" : "none"}
          className={
            star <= Math.round(rating)
              ? "pd__star pd__star--filled"
              : "pd__star"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------
   ProductView – all page state lives here. The parent renders it with
   key={product._id}, so selection, quantity and gallery reset by
   themselves when you move to another product.
------------------------------------------------------------------- */
function ProductView({
  product,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
}) {
  const {
    _id,
    name,
    price,
    image,
    alt,
    categories,
    sizes,
    isNew,
    isBestSeller,
    inStock,
    sold = 0,
    description,
    fabric,
    care = DEFAULT_CARE,
    reviews: initialReviews = DEFAULT_REVIEWS,
  } = product;

  const rawImages = product.images ?? buildGallery(image);

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState([]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [localFavorite, setLocalFavorite] = useState(false);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Use the app's wishlist when `wishlistIds` is provided; otherwise keep
  // only the button's visual state locally.
  const isFavorite = wishlistIds ? wishlistIds.includes(_id) : localFavorite;

  // Browser tab title
  useEffect(() => {
    const previous = document.title;
    document.title = `${name} | Ayila’s Collections`;
    return () => {
      document.title = previous;
    };
  }, [name]);

  // Reset the "Added" confirmation after 1.8s; cleanup prevents leaks.
  useEffect(() => {
    if (!added) return undefined;
    const id = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(id);
  }, [added]);

  const gallery = rawImages.map((src, i) =>
    failedIndices.includes(i) ? makePlaceholderImage(name, i) : src
  );
  const safeIndex = activeIndex < gallery.length ? activeIndex : 0;
  const shownSrc = gallery[safeIndex];

  const markFailedIndex = (index) =>
    setFailedIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));

  const avgRating = reviews.length
    ? (
        reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      ).toFixed(1)
    : "0.0";

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    const author = reviewAuthor.trim();
    const comment = reviewComment.trim();
    if (!author || !comment) {
      setReviewError("Please enter your name and review comment.");
      return;
    }

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    setReviews((prev) => [
      {
        id: `r-${Date.now()}`,
        author,
        rating: reviewRating,
        date: today,
        comment,
      },
      ...prev,
    ]);
    setReviewAuthor("");
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
    setReviewOpen(false);
  };

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    setSizeError(false);
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    onAddToCart?.(product, selectedSize, quantity);
    setAdded(true);
  };

  const handleWishlist = () => {
    const next = !isFavorite;
    if (!wishlistIds) setLocalFavorite(next);
    onToggleWishlist?.(product, next);
  };

  const badge = isNew ? "New Arrival" : isBestSeller ? "Best Seller" : null;
  const sizeLabelId = `pd-size-label-${_id}`;

  return (
    <main className="pd">
      <div className="pd__inner">
        {/* Breadcrumb */}
        <nav className="pd__breadcrumb" aria-label="Breadcrumb">
          <ol className="pd__crumbs">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/shop">Shop</Link>
            </li>
            <li aria-current="page">{name}</li>
          </ol>
        </nav>

        <div className="pd__layout">
          {/* ---------- Images ---------- */}
          <section
            className={`pd__gallery${
              gallery.length > 1 ? "" : " pd__gallery--single"
            }`}
            aria-label="Product images"
          >
            <div className="pd__main">
              {/* key={shownSrc} remounts the image so the fade-in replays */}
              <img
                key={shownSrc}
                className="pd__main-image"
                src={shownSrc}
                alt={`${alt} (${VIEW_LABELS[safeIndex] ?? `View ${safeIndex + 1}`})`}
                decoding="async"
                onError={() =>
                  !failedIndices.includes(safeIndex) && markFailedIndex(safeIndex)
                }
              />
              {gallery.length > 1 && (
                <span className="pd__counter" aria-hidden="true">
                  {safeIndex + 1} / {gallery.length}
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <ul className="pd__thumbs">
                {gallery.map((src, i) => (
                  <li key={`${_id}-thumb-${i}`}>
                    <button
                      type="button"
                      className={`pd__thumb${
                        i === safeIndex ? " pd__thumb--active" : ""
                      }`}
                      aria-label={`Show image ${i + 1} of ${gallery.length}`}
                      aria-current={i === safeIndex ? "true" : undefined}
                      onClick={() => setActiveIndex(i)}
                    >
                      <img
                        src={src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          !failedIndices.includes(i) && markFailedIndex(i)
                        }
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ---------- Information ---------- */}
          <section className="pd__info" aria-label="Product information">
            {badge && <span className="pd__badge">{badge}</span>}

            <h1 className="pd__name">{name}</h1>

            <div className="pd__rating">
              <StarRating rating={Number(avgRating)} size={15} />
              <span className="pd__rating-score">{avgRating}</span>
              <a href="#pd-reviews" className="pd__rating-link">
                ({reviews.length} {reviews.length === 1 ? "review" : "reviews"})
              </a>
            </div>

            <p className="pd__price">{formatPrice(price)}</p>

            <div className="pd__status-row">
              <p
                className={`pd__availability${
                  inStock ? "" : " pd__availability--out"
                }`}
              >
                <span className="pd__dot" aria-hidden="true" />
                {inStock ? "In Stock" : "Out of Stock"}
              </p>
              <span className="pd__sold">{sold} sold</span>
            </div>

            <p className="pd__description">{description}</p>

            <p className="pd__categories">
              <span className="pd__categories-label">Category:</span>{" "}
              {categories.map((slug, i) => (
                <span key={slug}>
                  <Link to={`/shop?category=${slug}`} className="pd__category">
                    {CATEGORY_LABELS[slug] ?? slug}
                  </Link>
                  {i < categories.length - 1 && ", "}
                </span>
              ))}
            </p>

            {/* Size */}
            <div className="pd__field" role="group" aria-labelledby={sizeLabelId}>
              <span id={sizeLabelId} className="pd__label">
                Size (years)
              </span>
              <div className="pd__size-list">
                {ALL_SIZES.map((size) => {
                  const available = sizes.includes(size);
                  const selected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      className={`pd__size${selected ? " pd__size--selected" : ""}`}
                      disabled={!available}
                      aria-pressed={selected}
                      aria-label={`Size ${size} years${
                        available ? "" : ", unavailable"
                      }`}
                      onClick={() => handleSelectSize(size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
              {sizeError && (
                <p className="pd__error" role="alert">
                  Please select a size before adding to cart.
                </p>
              )}
            </div>

            {/* Quantity */}
            <div className="pd__field">
              <span className="pd__label" id={`pd-qty-label-${_id}`}>
                Quantity
              </span>
              <div
                className="pd__qty"
                role="group"
                aria-labelledby={`pd-qty-label-${_id}`}
              >
                <button
                  type="button"
                  className="pd__qty-btn"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
                <output className="pd__qty-value" aria-live="polite">
                  {quantity}
                </output>
                <button
                  type="button"
                  className="pd__qty-btn"
                  aria-label="Increase quantity"
                  disabled={quantity >= MAX_QUANTITY}
                  onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
                >
                  <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="pd__actions">
              <button
                type="button"
                className={`pd__cart${added ? " pd__cart--added" : ""}`}
                disabled={!inStock}
                onClick={handleAddToCart}
              >
                {added ? (
                  <>
                    <Check size={18} strokeWidth={2} aria-hidden="true" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
                    {inStock ? "Add to Cart" : "Out of Stock"}
                  </>
                )}
              </button>

              <button
                type="button"
                className={`pd__wish${isFavorite ? " pd__wish--active" : ""}`}
                aria-pressed={isFavorite}
                onClick={handleWishlist}
              >
                <Heart
                  size={18}
                  strokeWidth={1.75}
                  fill={isFavorite ? "currentColor" : "none"}
                  aria-hidden="true"
                />
                {isFavorite ? "In Wishlist" : "Add to Wishlist"}
              </button>
            </div>
            <span className="pd__sr-status" role="status">
              {added ? `${name} added to cart` : ""}
            </span>

            {/* Additional information */}
            <div className="pd__accordion">
              <details className="pd__acc" open>
                <summary className="pd__acc-summary">
                  Product Details
                  <ChevronDown
                    className="pd__acc-icon"
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <div className="pd__acc-body">
                  <dl className="pd__specs">
                    <div>
                      <dt>Category</dt>
                      <dd>
                        {categories
                          .map((slug) => CATEGORY_LABELS[slug] ?? slug)
                          .join(", ")}
                      </dd>
                    </div>
                    <div>
                      <dt>Fabric</dt>
                      <dd>{fabric}</dd>
                    </div>
                    <div>
                      <dt>Age range</dt>
                      <dd>5–12 years</dd>
                    </div>
                  </dl>
                </div>
              </details>

              <details className="pd__acc">
                <summary className="pd__acc-summary">
                  Available Sizes
                  <ChevronDown
                    className="pd__acc-icon"
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <div className="pd__acc-body">
                  <p className="pd__acc-text">
                    Available in sizes {sizes.join(", ")} years.
                  </p>
                </div>
              </details>

              <details className="pd__acc">
                <summary className="pd__acc-summary">
                  Care Instructions
                  <ChevronDown
                    className="pd__acc-icon"
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <div className="pd__acc-body">
                  <ul className="pd__care">
                    {care.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </details>
            </div>
          </section>
        </div>

        {/* ---------- Product Reviews ---------- */}
        <section
          id="pd-reviews"
          className="pd__reviews"
          aria-labelledby="pd-reviews-heading"
        >
          <div className="pd__reviews-header">
            <div>
              <h2 id="pd-reviews-heading" className="pd__reviews-title">
                Customer Reviews
              </h2>
              <div className="pd__reviews-summary">
                <span className="pd__reviews-score">{avgRating}</span>
                <StarRating rating={Number(avgRating)} size={18} />
                <span className="pd__reviews-count">
                  Based on {reviews.length}{" "}
                  {reviews.length === 1 ? "review" : "reviews"}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="pd__review-toggle"
              onClick={() => setReviewOpen((open) => !open)}
            >
              {reviewOpen ? "Cancel" : "Write a Review"}
            </button>
          </div>

          {reviewOpen && (
            <form className="pd__review-form" onSubmit={handleReviewSubmit}>
              <div className="pd__review-field">
                <label htmlFor="pd-review-name" className="pd__label">
                  Your Name
                </label>
                <input
                  id="pd-review-name"
                  type="text"
                  className="pd__review-input"
                  placeholder="e.g. Ayesha K."
                  value={reviewAuthor}
                  onChange={(e) => {
                    setReviewAuthor(e.target.value);
                    setReviewError("");
                  }}
                />
              </div>

              <div className="pd__review-field">
                <span className="pd__label">Rating</span>
                <div className="pd__rating-picker" role="group" aria-label="Select rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`pd__star-btn${
                        star <= reviewRating ? " pd__star-btn--active" : ""
                      }`}
                      aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                      aria-pressed={star === reviewRating}
                      onClick={() => setReviewRating(star)}
                    >
                      <Star
                        size={20}
                        strokeWidth={1.75}
                        fill={star <= reviewRating ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pd__review-field">
                <label htmlFor="pd-review-comment" className="pd__label">
                  Your Review
                </label>
                <textarea
                  id="pd-review-comment"
                  rows={3}
                  className="pd__review-textarea"
                  placeholder="Share your thoughts about fit, fabric, and quality..."
                  value={reviewComment}
                  onChange={(e) => {
                    setReviewComment(e.target.value);
                    setReviewError("");
                  }}
                />
              </div>

              {reviewError && (
                <p className="pd__error" role="alert">
                  {reviewError}
                </p>
              )}

              <button type="submit" className="pd__review-submit">
                Submit Review
              </button>
            </form>
          )}

          <ul className="pd__review-list">
            {reviews.map((review) => (
              <li key={review.id} className="pd__review-card">
                <div className="pd__review-top">
                  <div>
                    <p className="pd__review-author">{review.author}</p>
                    <span className="pd__review-verified">Verified Buyer</span>
                  </div>
                  <span className="pd__review-date">{review.date}</span>
                </div>
                <StarRating rating={review.rating} size={15} />
                <p className="pd__review-text">{review.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

/**
 * ProductDetails – route element for /product/:slug
 * @param {Array}    products         – product objects (see shape above)
 * @param {boolean}  loading          – pass true while products are being fetched
 * @param {Array}    wishlistIds      – optional ids already in the app's wishlist
 * @param {function} onAddToCart      – (product, size, quantity) => void
 * @param {function} onToggleWishlist – (product, isNowFavorite) => void
 */
function ProductDetails({
  products = SAMPLE_PRODUCTS,
  loading = false,
  wishlistIds,
  onAddToCart,
  onToggleWishlist,
}) {
  const { slug } = useParams();

  // React Router keeps the old scroll position when only the URL changes.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) {
    return (
      <main className="pd pd--message">
        <p className="pd__message-text" role="status">
          Loading product…
        </p>
      </main>
    );
  }

  // The URL value is normally the slug; the _id is accepted too.
  const product = products.find((p) => p.slug === slug || p._id === slug);

  if (!product) {
    return (
      <main className="pd pd--message">
        <div className="pd__not-found">
          <h1 className="pd__not-found-title">Product Not Found</h1>
          <p className="pd__message-text">
            Sorry, we couldn’t find the product you’re looking for. It may have
            been moved or is no longer available.
          </p>
          <Link to="/shop" className="pd__back">
            Back to Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ProductView
      key={product._id}
      product={product}
      wishlistIds={wishlistIds}
      onAddToCart={onAddToCart}
      onToggleWishlist={onToggleWishlist}
    />
  );
}

export default ProductDetails;