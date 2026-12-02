import { Link } from "react-router-dom";
import "./FeaturedCategories.css";

/*
  Put your images in: public/images/categories/
  Use the same ratio for all four (about 800x1000, 4:5), WebP or JPG, under ~150 KB each.
  Replace the alt text so it describes your actual photos.
*/
const DEFAULT_CATEGORIES = [
  {
    id: "boys",
    name: "Boys Collection",
    image: "/images/categories/boys.jpg",
    alt: "Boy wearing a stylish casual outfit",
    to: "/boys",
  },
  {
    id: "girls",
    name: "Girls Collection",
    image: "/images/categories/girls.jpg",
    alt: "Girl wearing a colourful dress",
    to: "/girls",
  },
  {
    id: "casual",
    name: "Casual Wear",
    image: "/images/categories/casual.jpg",
    alt: "Children in relaxed everyday clothing",
    to: "/shop?category=casual-wear",
  },
  {
    id: "party",
    name: "Party Wear",
    image: "/images/categories/party.jpg",
    alt: "Children dressed in festive party outfits",
    to: "/shop?category=party-wear",
  },
];

/* Reusable card – the whole card is one Link, so there are no nested links. */
function CategoryCard({ name, image, alt, to }) {
  return (
    <li className="categories__item">
      <Link to={to} className="category-card">
        <div className="category-card__media">
          <img
            className="category-card__image"
            src={image}
            alt={alt}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="category-card__body">
          <h3 className="category-card__name">{name}</h3>
          <span className="category-card__link">Explore Collection</span>
        </div>
      </Link>
    </li>
  );
}

/**
 * FeaturedCategories
 * @param {Array} categories – list of { id, name, image, alt, to }
 */
function FeaturedCategories({ categories = DEFAULT_CATEGORIES }) {
  return (
    <section className="categories" aria-labelledby="categories-heading">
      <div className="categories__inner">
        <header className="categories__header">
          <h2 id="categories-heading" className="categories__title">
            Explore Our Collections
          </h2>
          <p className="categories__subtitle">
            Find the perfect style for every little moment.
          </p>
        </header>

        <ul className="categories__grid">
          {categories.map((category) => (
            <CategoryCard key={category.id} {...category} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default FeaturedCategories;