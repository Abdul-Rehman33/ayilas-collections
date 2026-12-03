import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart, ShoppingBag } from "lucide-react";
import "./BestSellers.css";

/* ------------------------------------------------------------------
   PRODUCT DATA (kept separate from the markup)
   The shape mirrors a typical MongoDB document, so later you can pass
   products fetched from your Express API through the `products` prop
   (e.g. GET /api/products?bestSeller=true&limit=4) and delete
   SAMPLE_PRODUCTS.

   {
     _id:          string   – MongoDB id
     slug:         string   – used in the product details URL: /product/:slug
     name:         string
     price:        number   – in PKR
     image:        string   – image URL
     alt:          string   – image description
     sizes:        number[] – AVAILABLE sizes (years), any of 5–12
     isBestSeller: boolean  – shows the "Best Seller" badge
   }

   Put sample images in: public/images/products/
------------------------------------------------------------------- */
const SAMPLE_PRODUCTS = [
  {
    _id: "b1",
    slug: "boys-cargo-joggers",
    name: "Boys Cargo Joggers",
    price: 2650,
    image: "/images/products/boys-joggers.jpg",
    alt: "Boy wearing olive cargo joggers and white sneakers",
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isBestSeller: true,
  },
  {
    _id: "b2",
    slug: "girls-cotton-frock",
    name: "Girls Cotton Frock",
    price: 2450,
    image: "/images/products/girls-frock.jpg",
    alt: "Girl wearing a soft cotton frock with short sleeves",
    sizes: [5, 6, 7, 8, 9, 10],
    isBestSeller: true,
  },
  {
    _id: "b3",
    slug: "kids-fleece-hoodie",
    name: "Kids Fleece Hoodie",
    price: 3150,
    image: "/images/products/kids-hoodie.jpg",
    alt: "Child wearing a grey fleece hoodie",
    sizes: [6, 7, 8, 9, 10, 11],
    isBestSeller: true,
  },
  {
    _id: "b4",
    slug: "boys-graphic-cotton-tshirt",
    name: "Boys Graphic Cotton T-Shirt",
    price: 1450,
    image: "/images/products/boys-tshirt.jpg",
    alt: "Boy wearing a white cotton t-shirt with a small graphic print",
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isBestSeller: true,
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
  const { slug, name, price, image, alt, isBestSeller } = product;

  const [added, setAdded] = useState(false);

  // Reset the "Added" confirmation after 1.8s; cleanup prevents leaks.
  useEffect(() => {
    if (!added) return undefined;
    const id = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(id);
  }, [added]);

  const handleAddToCart = () => {
    onAddToCart?.(product);
    setAdded(true);
  };

  return (
    <li className="bestsellers__item">
      <article className="bs-card">
        <div className="bs-card__media">
          <img
            className="bs-card__image"
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
          />

          {isBestSeller && <span className="bs-card__badge">Best Seller</span>}

          <button
            type="button"
            className={`bs-card__wish${isFavorite ? " bs-card__wish--active" : ""}`}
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

        <div className="bs-card__body">
          <h3 className="bs-card__name">
            <Link to={`/product/${slug}`} className="bs-card__link">
              {name}
            </Link>
          </h3>
          <p className="bs-card__price">{formatPrice(price)}</p>

          <p className="bs-card__sizes">
            <span className="bs-card__sizes-label">Sizes (5 - 12)</span>
          </p>

          <button
            type="button"
            className={`bs-card__cart${added ? " bs-card__cart--added" : ""}`}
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
          <span className="bs-card__sr-status" role="status">
            {added ? `${name} added to cart` : ""}
          </span>
        </div>
      </article>
    </li>
  );
}

/**
 * BestSellers
 * @param {Array}    products         – product objects (see shape above)
 * @param {function} onAddToCart      – (product) => void
 * @param {function} onToggleWishlist – (product, isNowFavorite) => void
 */
function BestSellers({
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
    <section className="bestsellers" aria-labelledby="bestsellers-heading">
      <div className="bestsellers__inner">
        <header className="bestsellers__header">
          <h2 id="bestsellers-heading" className="bestsellers__title">
            Best Sellers
          </h2>
          <p className="bestsellers__subtitle">
            Our most-loved styles, picked for little fashion lovers.
          </p>
        </header>

        <ul className="bestsellers__grid">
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

        <div className="bestsellers__footer">
          <Link to="/shop" className="bestsellers__view-all">
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}

export default BestSellers;