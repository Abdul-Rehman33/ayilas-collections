import { BadgeCheck, Eye, Heart, Smile, Sparkles, Target } from "lucide-react";
import "./About.css";

/*
  Page content kept separate from the markup – edit the text here.
  Hero image goes in: public/images/about/about-hero.jpg
  (wide photo, about 1920x800, WebP or JPG, under ~250 KB)
*/
const HERO = {
  image: "/images/about/about-hero.jpg",
  imagePosition: "center",
  alt: "Children smiling together in colourful, comfortable outfits",
  heading: "About Ayila’s Collections",
  subtitle: "Making childhood more stylish, comfortable, and special.",
};

const STORY = {
  heading: "Our Story",
  paragraphs: [
    "Ayila’s Collections is a children’s clothing brand focused exclusively on kids aged 5–12 years.",
    "We aim to provide stylish, comfortable, and practical clothing for everyday moments and special occasions, from school days and playtime to birthdays and family celebrations.",
  ],
  highlight: {
    value: "5–12",
    label: "years",
    caption: "Our exclusive focus. Every style is chosen for this age group.",
  },
};

const MISSION = {
  heading: "Our Mission",
  icon: Target,
  text: "To make children’s fashion comfortable, accessible, and enjoyable through thoughtfully selected styles.",
};

const VISION = {
  heading: "Our Vision",
  icon: Eye,
  text: "To become a trusted destination for children’s clothing where quality, comfort, and style come together.",
};

const VALUES = [
  {
    id: "quality",
    icon: BadgeCheck,
    title: "Quality",
    description:
      "We select clothing with care, paying attention to fabric, finish, and detail.",
  },
  {
    id: "comfort",
    icon: Heart,
    title: "Comfort",
    description:
      "Soft, easy-to-wear styles that let children move, play, and be themselves.",
  },
  {
    id: "style",
    icon: Sparkles,
    title: "Style",
    description:
      "Trendy and timeless designs that let every child show their own personality.",
  },
  {
    id: "satisfaction",
    icon: Smile,
    title: "Customer Satisfaction",
    description:
      "We want every family to enjoy a simple, friendly shopping experience.",
  },
];

/* Reusable card for Mission / Vision */
function StatementCard({ id, heading, icon: Icon, text, variant }) {
  return (
    <article className={`about__statement about__statement--${variant}`}>
      <div className="about__statement-icon" aria-hidden="true">
        <Icon size={26} strokeWidth={1.5} />
      </div>
      <h2 id={id} className="about__statement-title">
        {heading}
      </h2>
      <p className="about__statement-text">{text}</p>
    </article>
  );
}

function About() {
  return (
    <main className="about">
      {/* ---------- 1. Hero ---------- */}
      <section className="about-hero" aria-labelledby="about-heading">
        <picture className="about-hero__media">
          <img
            className="about-hero__image"
            src={HERO.image}
            alt={HERO.alt}
            style={{ objectPosition: HERO.imagePosition }}
            decoding="async"
          />
        </picture>
        <div className="about-hero__overlay" aria-hidden="true" />
        <div className="about-hero__content">
          <h1 id="about-heading" className="about-hero__title">
            {HERO.heading}
          </h1>
          <p className="about-hero__subtitle">{HERO.subtitle}</p>
        </div>
      </section>

      {/* ---------- 2. Our Story ---------- */}
      <section className="about__section" aria-labelledby="story-heading">
        <div className="about__inner about__story">
          <div className="about__story-text">
            <h2 id="story-heading" className="about__title">
              {STORY.heading}
            </h2>
            {STORY.paragraphs.map((paragraph) => (
              <p key={paragraph} className="about__paragraph">
                {paragraph}
              </p>
            ))}
          </div>

          <aside className="about__highlight" aria-label="Our focus">
            <p className="about__highlight-value">
              {STORY.highlight.value}
              <span className="about__highlight-unit"> {STORY.highlight.label}</span>
            </p>
            <p className="about__highlight-caption">{STORY.highlight.caption}</p>
          </aside>
        </div>
      </section>

      {/* ---------- 3 + 4. Mission and Vision ---------- */}
      <section
        className="about__section about__section--tight"
        aria-label="Our mission and vision"
      >
        <div className="about__inner about__statements">
          <StatementCard id="mission-heading" variant="dark" {...MISSION} />
          <StatementCard id="vision-heading" variant="light" {...VISION} />
        </div>
      </section>

      {/* ---------- 5. Our Values ---------- */}
      <section className="about__section" aria-labelledby="values-heading">
        <div className="about__inner">
          <header className="about__header">
            <h2 id="values-heading" className="about__title">
              Our Values
            </h2>
            <p className="about__subtitle">
              The ideas that guide everything we choose for little ones.
            </p>
          </header>

          <ul className="about__values">
            {VALUES.map(({ id, icon: Icon, title, description }) => (
              <li key={id} className="about__value">
                <div className="about__value-icon" aria-hidden="true">
                  <Icon size={24} strokeWidth={1.5} />
                </div>
                <div className="about__value-text">
                  <h3 className="about__value-title">{title}</h3>
                  <p className="about__value-desc">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default About;