import { Link } from "react-router-dom";
import { Music2 } from "lucide-react";
import "./Footer.css";

function InstagramIcon({ size = 20, strokeWidth = 1.75, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ size = 20, strokeWidth = 1.75, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

const BRAND_NAME = "Ayila’s Collections";
const BRAND_DESCRIPTION =
  "Bringing comfort, style, and happiness to every little wardrobe.";
const COPYRIGHT = "© 2026 Ayila’s Collections. All rights reserved.";

/* Footer data kept separate from the markup. */
const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

// FAQs is intentionally left out because there is no FAQ page yet.
// When you create one, add: { label: "FAQs", to: "/faqs" }
const SUPPORT_LINKS = [{ label: "Contact Us", to: "/contact" }];

// Placeholder URLs – replace each `href` with your real profile link.
// Lucide has no TikTok logo, so a music-note icon is used for it.
const SOCIAL_LINKS = [
  { name: "Instagram", href: "https://www.instagram.com/", icon: InstagramIcon },
  { name: "Facebook", href: "https://www.facebook.com/", icon: FacebookIcon },
  { name: "TikTok", href: "https://www.tiktok.com/", icon: Music2 },
];

/* Reusable list of internal links */
function FooterLinks({ links }) {
  return (
    <ul className="footer__list">
      {links.map(({ label, to }) => (
        <li key={`${to}-${label}`}>
          <Link to={to} className="footer__link">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <Link to="/" className="footer__brand-name">
              {BRAND_NAME}
            </Link>
            <p className="footer__description">{BRAND_DESCRIPTION}</p>
          </div>

          {/* Quick links */}
          <nav className="footer__col" aria-labelledby="footer-quick-links">
            <h2 id="footer-quick-links" className="footer__heading">
              Quick Links
            </h2>
            <FooterLinks links={QUICK_LINKS} />
          </nav>

          {/* Customer support */}
          <nav className="footer__col" aria-labelledby="footer-support">
            <h2 id="footer-support" className="footer__heading">
              Customer Support
            </h2>
            <FooterLinks links={SUPPORT_LINKS} />
          </nav>

          {/* Social media */}
          <div className="footer__col footer__col--social">
            <h2 id="footer-social" className="footer__heading">
              Follow Us
            </h2>
            <ul className="footer__social" aria-labelledby="footer-social">
              {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                <li key={name}>
                  <a
                    href={href}
                    className="footer__social-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${BRAND_NAME} on ${name} (opens in a new tab)`}
                  >
                    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">{COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;