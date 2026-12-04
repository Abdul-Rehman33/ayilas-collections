import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, ChevronDown, Heart, ShoppingBag } from "lucide-react";
import "./Shop.css";

/* ------------------------------------------------------------------
   SHOP DATA (kept separate from the markup)
   Product shape mirrors a MongoDB document. Later, fetch products from
   your Express API and pass them in through the `products` prop
   (or replace SAMPLE_PRODUCTS with fetched state), then delete this array.

   {
     _id:          string    – MongoDB id
     slug:         string    – product details URL: /product/:slug
     name:         string
     price:        number    – in PKR
     image:        string    – image URL
     alt:          string    – image description
     categories:   string[]  – any of "boys", "girls", "casual-wear", "party-wear"
     sizes:        number[]  – available sizes (years). Kept in the data for
                               later; not displayed on the card.
     isNew:        boolean
     isBestSeller: boolean
     createdAt:    string    – ISO date, used for "Newest First"
   }

   Put sample images in: public/images/shop/
------------------------------------------------------------------- */
const CATEGORIES = [
  { slug: "all", label: "All Products" },
  { slug: "boys", label: "Boys Collection" },
  { slug: "girls", label: "Girls Collection" },
  { slug: "casual-wear", label: "Casual Wear" },
  { slug: "party-wear", label: "Party Wear" },
];

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
];

const SORTERS = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
};

const SAMPLE_PRODUCTS = [
  {
    _id: "s1",
    slug: "boys-checked-cotton-shirt",
    name: "Boys Checked Cotton Shirt",
    price: 2150,
    image: "/images/shop/boys-checked-shirt.jpg",
    alt: "Boy wearing a blue checked cotton shirt",
    categories: ["boys", "casual-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: true,
    isBestSeller: false,
    createdAt: "2026-11-20",
  },
  {
    _id: "s2",
    slug: "boys-slim-fit-chinos",
    name: "Boys Slim Fit Chinos",
    price: 2750,
    image: "/images/shop/boys-chinos.jpg",
    alt: "Boy wearing beige slim fit chino trousers",
    categories: ["boys", "casual-wear"],
    sizes: [6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: false,
    createdAt: "2026-10-05",
  },
  {
    _id: "s3",
    slug: "boys-waistcoat-set",
    name: "Boys Waistcoat Set",
    price: 4950,
    image: "/images/shop/boys-waistcoat-set.jpg",
    alt: "Boy dressed in a grey waistcoat set with a white shirt",
    categories: ["boys", "party-wear"],
    sizes: [5, 6, 7, 8, 9, 10],
    isNew: true,
    isBestSeller: false,
    createdAt: "2026-11-28",
  },
  {
    _id: "s4",
    slug: "boys-cotton-shalwar-kameez",
    name: "Boys Cotton Shalwar Kameez",
    price: 3650,
    image: "/images/shop/boys-shalwar-kameez.jpg",
    alt: "Boy wearing a white cotton shalwar kameez",
    categories: ["boys", "party-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: true,
    createdAt: "2026-09-12",
  },
  {
    _id: "s5",
    slug: "girls-ruffle-party-dress",
    name: "Girls Ruffle Party Dress",
    price: 4250,
    image: "/images/shop/girls-ruffle-dress.jpg",
    alt: "Girl wearing a layered ruffle party dress",
    categories: ["girls", "party-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11],
    isNew: true,
    isBestSeller: false,
    createdAt: "2026-11-25",
  },
  {
    _id: "s6",
    slug: "girls-cotton-printed-top",
    name: "Girls Cotton Printed Top",
    price: 1350,
    image: "/images/shop/girls-printed-top.jpg",
    alt: "Girl wearing a light cotton top with a small print",
    categories: ["girls", "casual-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: true,
    createdAt: "2026-08-18",
  },
  {
    _id: "s7",
    slug: "girls-denim-dungarees",
    name: "Girls Denim Dungarees",
    price: 3350,
    image: "/images/shop/girls-dungarees.jpg",
    alt: "Girl wearing blue denim dungarees over a white top",
    categories: ["girls", "casual-wear"],
    sizes: [5, 6, 7, 8, 9],
    isNew: false,
    isBestSeller: false,
    createdAt: "2026-10-22",
  },
  {
    _id: "s8",
    slug: "girls-gharara-set",
    name: "Girls Gharara Set",
    price: 5450,
    image: "/images/shop/girls-gharara.jpg",
    alt: "Girl wearing an embroidered gharara set",
    categories: ["girls", "party-wear"],
    sizes: [6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: false,
    createdAt: "2026-09-30",
  },
  {
    _id: "s9",
    slug: "boys-zip-up-sweatshirt",
    name: "Boys Zip-Up Sweatshirt",
    price: 2950,
    image: "/images/shop/boys-sweatshirt.jpg",
    alt: "Boy wearing a charcoal zip-up sweatshirt",
    categories: ["boys", "casual-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: false,
    createdAt: "2026-10-15",
  },
  {
    _id: "s10",
    slug: "girls-pleated-skirt",
    name: "Girls Pleated Skirt",
    price: 1950,
    image: "/images/shop/girls-pleated-skirt.jpg",
    alt: "Girl wearing a navy pleated skirt",
    categories: ["girls", "casual-wear"],
    sizes: [5, 6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: false,
    createdAt: "2026-07-28",
  },
  {
    _id: "s11",
    slug: "girls-knit-cardigan",
    name: "Girls Knit Cardigan",
    price: 2850,
    image: "/images/shop/girls-cardigan.jpg",
    alt: "Girl wearing a cream knit cardigan with buttons",
    categories: ["girls", "casual-wear"],
    sizes: [5, 6, 7, 8, 9, 10],
    isNew: true,
    isBestSeller: false,
    createdAt: "2026-11-10",
  },
  {
    _id: "s12",
    slug: "boys-formal-shirt-trouser-set",
    name: "Boys Formal Shirt and Trouser Set",
    price: 4450,
    image: "/images/shop/boys-formal-set.jpg",
    alt: "Boy dressed in a white formal shirt and black trousers",
    categories: ["boys", "party-wear"],
    sizes: [6, 7, 8, 9, 10, 11, 12],
    isNew: false,
    isBestSeller: true,
    createdAt: "2026-08-05",
  },
];

const formatPrice = (value) => `PKR ${Number(value).toLocaleString("en-US")}`;

/* ------------------------------------------------------------------
   ProductCard
   The whole card is clickable via a "stretched link" on the product
   name; the heart and Add to Cart buttons sit above it.
------------------------------------------------------------------- */
function ProductCard({ product, isFavorite, onToggleWishlist, onAddToCart }) {
  const { slug, name, price, image, alt, isNew, isBestSeller } = product;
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

  const badge = isNew ? "New Arrival" : isBestSeller ? "Best Seller" : null;

  return (
    <li className="shop__item">
      <article className="shop-card">
        <div className="shop-card__media">
          <img
            className="shop-card__image"
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
          />

          {badge && <span className="shop-card__badge">{badge}</span>}

          <button
            type="button"
            className="shop-card__wish"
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

        <div className="shop-card__body">
          <h3 className="shop-card__name">
            <Link to={`/product/${slug}`} className="shop-card__link">
              {name}
            </Link>
          </h3>
          <p className="shop-card__price">{formatPrice(price)}</p>

          <button
            type="button"
            className={`shop-card__cart${added ? " shop-card__cart--added" : ""}`}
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
          <span className="shop-card__sr-status" role="status">
            {added ? `${name} added to cart` : ""}
          </span>
        </div>
      </article>
    </li>
  );
}

/**
 * Shop
 * @param {Array}    products         – product objects (see shape above)
 * @param {function} onAddToCart      – (product) => void
 * @param {function} onToggleWishlist – (product, isNowFavorite) => void
 *
 * The selected category and the search text live in the URL
 * (/shop?category=girls&search=dress), so filtered pages can be shared,
 * the browser Back button works, and the homepage links such as
 * /shop?category=party-wear land on the right filter automatically.
 */
function Shop({ products = SAMPLE_PRODUCTS, onAddToCart, onToggleWishlist }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState("default");
  const [favoriteIds, setFavoriteIds] = useState([]);

  // Read the filter from the URL; fall back to "all" for unknown values.
  const categoryParam = searchParams.get("category");
  const activeCategory = CATEGORIES.some((c) => c.slug === categoryParam)
    ? categoryParam
    : "all";
  const searchText = (searchParams.get("search") || "").trim();

  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug === "all") next.delete("category");
    else next.set("category", slug);
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSortBy("default");
  };

  const clearSearch = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("search");
    setSearchParams(next);
  };

  // Filter, then sort. Recomputed only when its inputs change.
  const visibleProducts = useMemo(() => {
    const needle = searchText.toLowerCase();
    const filtered = products.filter(
      (p) =>
        (activeCategory === "all" || p.categories.includes(activeCategory)) &&
        (!needle || p.name.toLowerCase().includes(needle))
    );
    const sorter = SORTERS[sortBy];
    return sorter ? [...filtered].sort(sorter) : filtered;
  }, [products, activeCategory, searchText, sortBy]);

  const handleToggleWishlist = (product) => {
    const willBeFavorite = !favoriteIds.includes(product._id);
    setFavoriteIds((prev) =>
      willBeFavorite
        ? [...prev, product._id]
        : prev.filter((id) => id !== product._id)
    );
    onToggleWishlist?.(product, willBeFavorite);
  };

  const count = visibleProducts.length;

  return (
    <main className="shop">
      <div className="shop__inner">
        <header className="shop__header">
          <h1 className="shop__title">Shop Our Collection</h1>
          <p className="shop__subtitle">
            Discover stylish and comfortable outfits for little ones.
          </p>
        </header>

        <div className="shop__toolbar">
          <div className="shop__filters" role="group" aria-label="Filter by category">
            {CATEGORIES.map(({ slug, label }) => (
              <button
                key={slug}
                type="button"
                className={`shop__filter${
                  activeCategory === slug ? " shop__filter--active" : ""
                }`}
                aria-pressed={activeCategory === slug}
                onClick={() => selectCategory(slug)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="shop__sort">
            <label htmlFor="shop-sort" className="shop__sort-label">
              Sort by
            </label>
            <div className="shop__select-wrap">
              <select
                id="shop-sort"
                className="shop__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="shop__select-icon"
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="shop__meta">
          <p className="shop__count" role="status">
            {count} {count === 1 ? "product" : "products"}
            {searchText && (
              <>
                {" "}
                for “{searchText}”{" "}
                <button type="button" className="shop__clear" onClick={clearSearch}>
                  Clear search
                </button>
              </>
            )}
          </p>
        </div>

        {count > 0 ? (
          <ul className="shop__grid">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isFavorite={favoriteIds.includes(product._id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </ul>
        ) : (
          <div className="shop__empty">
            <h2 className="shop__empty-title">No products found</h2>
            <p className="shop__empty-text">
              We couldn’t find any products here right now. Try another category
              or view the full collection.
            </p>
            <button type="button" className="shop__empty-btn" onClick={clearFilters}>
              View All Products
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default Shop;