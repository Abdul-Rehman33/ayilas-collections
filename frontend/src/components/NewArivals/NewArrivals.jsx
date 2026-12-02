import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart, ShoppingBag } from "lucide-react";
import "./NewArrivals.css";

/* ------------------------------------------------------------------
   PRODUCT DATA (kept separate from the markup)
   The shape mirrors a typical MongoDB document, so later you can pass
   products fetched from your Express API through the `products` prop
   and delete SAMPLE_PRODUCTS.

   {
     _id:   string   – MongoDB id
     slug:  string   – used in the product details URL: /product/:slug
     name:  string
     price: number   – in PKR
     image: string   – image URL
     alt:   string   – image description
     sizes: number[] – AVAILABLE sizes (years), any of 5–12
     isNew: boolean  – shows the "New Arrival" badge
   }

   Put sample images in: public/images/products/
------------------------------------------------------------------- */
const ALL_SIZES = [5, 6, 7, 8, 9, 10, 11, 12];

const SAMPLE_PRODUCTS = [
  {
    _id: "p1",
    slug: "boys-cotton-polo-shirt",
    name: "Boys Cotton Polo Shirt",
    price: 1850,
    image: "/images/products/boys-polo.jpg",
    alt: "Boy wearing a navy cotton polo shirt",
    sizes: [5, 6, 7, 8, 9, 10, 11],
    isNew: true,
  },
  {
    _id: "p2",
    slug: "girls-floral-summer-dress",
    name: "Girls Floral Summer Dress",
    price: 2950,
    image: "/images/products/girls-dress.jpg",
    alt: "Girl wearing a light floral summer dress",
    sizes: [5, 6, 7, 8, 9, 10],
    isNew: true,
  },
  {
    _id: "p3",
    slug: "boys-denim-jacket",
    name: "Boys Classic Denim Jacket",
    price: 3450,
    image: "/images/products/boys-denim-jacket.jpg",
    alt: "Boy wearing a classic blue denim jacket",
    sizes: [6, 7, 8, 9, 10, 11, 12],
    isNew: true,
  },
  {
    _id: "p4",
    slug: "girls-embroidered-kurta-set",
    name: "Girls Embroidered Kurta Set",
    price: 3250,
    image: "/images/products/girls-kurta.jpg",
    alt: "Girl wearing an embroidered cotton kurta set",
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: true,
  },
];

const formatPrice = (value) => `PKR ${Number(value).toLocaleString("en-US")}`;

/* ------------------------------------------------------------------
   ProductCard
   The whole card is clickable through a "stretched link" on the product
   name (its ::after covers the card). Buttons sit above that layer, so
   we never nest a button inside a link (which is invalid HTML).
------------------------------------------------------------------- */
function ProductCard({ product, isFavorite, onToggleWishlist, onAddToCart }) {
  const { _id, slug, name, price, image, alt, sizes, isNew } = product;

  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  // Reset the "Added" confirmation after 1.8s; cleanup prevents leaks.
  useEffect(() => {
    if (!added) return undefined;
    const id = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(id);
  }, [added]);

  const handleSelectSize = (size) => {
    setSelectedSize(size);
    setSizeError(false);
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    onAddToCart?.(product, selectedSize);
    setAdded(true);
  };

  const sizeLabelId = `sizes-label-${_id}`;

  return (
    <li className="arrivals__item">
      <article className="arrival-card">
        <div className="arrival-card__media">
          <img
            className="arrival-card__image"
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
          />

          {isNew && <span className="arrival-card__badge">New Arrival</span>}

          <button
            type="button"
            className={`arrival-card__wish${
              isFavorite ? " arrival-card__wish--active" : ""
            }`}
            aria-label={`Add ${name} to wishlist`}
            aria-pressed={isFavorite}
            onClick={() => onToggleWishlist(product)}
          >
            <Heart
              size={18}
              strokeWidth={1.75}
              fill={isFavorite ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="arrival-card__body">
          <h3 className="arrival-card__name">
            <Link to={`/product/${slug}`} className="arrival-card__link">
              {name}
            </Link>
          </h3>
          <p className="arrival-card__price">{formatPrice(price)}</p>

          <div className="arrival-card__sizes" role="group" aria-labelledby={sizeLabelId}>
            <span id={sizeLabelId} className="arrival-card__sizes-label">
              Sizes (years)
            </span>
            <div className="arrival-card__size-list">
              {ALL_SIZES.map((size) => {
                const available = sizes.includes(size);
                const selected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    className={`arrival-card__size${
                      selected ? " arrival-card__size--selected" : ""
                    }`}
                    disabled={!available}
                    aria-pressed={selected}
                    aria-label={`Size ${size} years${available ? "" : ", unavailable"}`}
                    onClick={() => handleSelectSize(size)}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {sizeError && (
            <p className="arrival-card__error" role="alert">
              Please select a size.
            </p>
          )}

          <button
            type="button"
            className={`arrival-card__cart${
              added ? " arrival-card__cart--added" : ""
            }`}
            onClick={handleAddToCart}
          >
            {added ? (
              <>
                <Check size={16} strokeWidth={2} aria-hidden="true" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
                Add to Cart
              </>
            )}
          </button>
          <span className="arrival-card__sr-status" role="status">
            {added ? `${name} added to cart` : ""}
          </span>
        </div>
      </article>
    </li>
  );
}

/**
 * NewArrivals
 * @param {Array}    products         – product objects (see shape above)
 * @param {function} onAddToCart      – (product, size) => void
 * @param {function} onToggleWishlist – (product, isNowFavorite) => void
 */
function NewArrivals({
  products = SAMPLE_PRODUCTS,
  onAddToCart,
  onToggleWishlist,
}) {
  // Ids of favourited products. Lift this to Context/Redux later if the
  // Navbar needs a wishlist count.
  const [favoriteIds, setFavoriteIds] = useState([]);

  const handleToggleWishlist = (product) => {
    const willBeFavorite = !favoriteIds.includes(product._id);
    setFavoriteIds((prev) =>
      willBeFavorite
        ? [...prev, product._id]
        : prev.filter((id) => id !== product._id)
    );
    onToggleWishlist?.(product, willBeFavorite);
  };

  if (!products.length) return null;

  return (
    <section className="arrivals" aria-labelledby="arrivals-heading">
      <div className="arrivals__inner">
        <header className="arrivals__header">
          <h2 id="arrivals-heading" className="arrivals__title">
            New Arrivals
          </h2>
          <p className="arrivals__subtitle">
            Discover the latest styles for little ones.
          </p>
        </header>

        <ul className="arrivals__grid">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isFavorite={favoriteIds.includes(product._id)}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </ul>

        <div className="arrivals__footer">
          <Link to="/shop" className="arrivals__view-all">
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NewArrivals;