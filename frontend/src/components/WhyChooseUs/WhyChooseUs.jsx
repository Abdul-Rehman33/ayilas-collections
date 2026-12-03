import { BadgeCheck, Heart, ShoppingBag, Sparkles } from "lucide-react";
import "./WhyChooseUs.css";

/* Feature data kept separate from the markup – edit text or icons here. */
const DEFAULT_FEATURES = [
  {
    id: "quality",
    icon: BadgeCheck,
    title: "Quality Clothing",
    description:
      "Carefully selected clothing designed with attention to quality and detail.",
  },
  {
    id: "comfort",
    icon: Heart,
    title: "Comfort First",
    description:
      "Comfortable styles that let kids move, play, and enjoy every moment.",
  },
  {
    id: "style",
    icon: Sparkles,
    title: "Stylish Designs",
    description:
      "Discover trendy and beautiful outfits for every little personality.",
  },
  {
    id: "shopping",
    icon: ShoppingBag,
    title: "Easy Shopping",
    description:
      "Enjoy a simple and convenient shopping experience from browsing to ordering.",
  },
];

/* Reusable card */
function FeatureCard({ icon: Icon, title, description }) {
  return (
    <li className="why__item">
      <div className="why__icon" aria-hidden="true">
        <Icon size={24} strokeWidth={1.5} />
      </div>
      <div className="why__text">
        <h3 className="why__card-title">{title}</h3>
        <p className="why__card-desc">{description}</p>
      </div>
    </li>
  );
}

/**
 * WhyChooseUs
 * @param {Array} features – list of { id, icon, title, description }
 *                           (`icon` is a Lucide component, not a string)
 */
function WhyChooseUs({ features = DEFAULT_FEATURES }) {
  return (
    <section className="why" aria-labelledby="why-heading">
      <div className="why__inner">
        <header className="why__header">
          <h2 id="why-heading" className="why__title">
            Why Choose Ayila’s Collections?
          </h2>
          <p className="why__subtitle">
            Because little ones deserve comfort, quality, and style.
          </p>
        </header>

        <ul className="why__grid">
          {features.map(({ id, ...feature }) => (
            <FeatureCard key={id} {...feature} />
          ))}
        </ul>
      </div>
    </section>
  );
}

export default WhyChooseUs;