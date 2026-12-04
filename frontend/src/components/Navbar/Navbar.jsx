import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import "./Navbar.css";

const BRAND_NAME = "Ayila’s Collections";

const NAV_LINKS = [
  { label: "Home", to: "/", end: true },
  { label: "Shop", to: "/shop" },
  { label: "Boys", to: "/shop?category=boys" },
  { label: "Girls", to: "/shop?category=girls" },
  { label: "New Arrivals", to: "/new-arrivals" },
];

const MOBILE_QUERY = "(min-width: 769px)";

/* Reusable search form – used in the desktop bar and the mobile search row. */
function SearchForm({ id, value, onChange, onSubmit, className = "" }) {
  return (
    <form
      className={`navbar__search ${className}`.trim()}
      role="search"
      onSubmit={onSubmit}
    >
      <label htmlFor={id} className="navbar__sr-only">
        Search products
      </label>
      <button type="submit" className="navbar__search-btn" aria-label="Search">
        <Search size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <input
        id={id}
        type="search"
        className="navbar__search-input"
        placeholder="Search"
        value={value}
        onChange={onChange}
        autoComplete="off"
      />
    </form>
  );
}

/**
 * Navbar
 * @param {number}   cartCount – number shown in the cart badge (hidden when 0)
 * @param {function} onSearch  – optional; receives the search text.
 *                               If omitted, navigates to /shop?search=<text>
 */
function Navbar({ cartCount = 0, onSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);

  const openMenu = () => setMenuOpen(true);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  /* Close the menu whenever the route changes. */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  /* While open: lock page scroll, move focus into the drawer, close on Escape. */
  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeMenu(true);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  /* If the window grows to desktop width, make sure the drawer is closed. */
  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const handleChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  /* Keep Tab focus inside the open drawer. */
  const handleDrawerKeyDown = (e) => {
    if (e.key !== "Tab" || !drawerRef.current) return;
    const focusable = drawerRef.current.querySelectorAll("a[href], button");
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    if (onSearch) onSearch(text);
    else navigate(`/shop?search=${encodeURIComponent(text)}`);
  };

  const displayCount = cartCount > 99 ? "99+" : cartCount;
  const activeCategory = new URLSearchParams(search).get("category");
  const isNavItemActive = (to) => {
    if (to === "/shop") {
      return (
        pathname === "/shop" &&
        activeCategory !== "boys" &&
        activeCategory !== "girls"
      );
    }
    if (to === "/shop?category=boys") {
      return pathname === "/shop" && activeCategory === "boys";
    }
    if (to === "/shop?category=girls") {
      return pathname === "/shop" && activeCategory === "girls";
    }
    return pathname === to;
  };
  const navLinkClass = (to) =>
    `navbar__link${isNavItemActive(to) ? " navbar__link--active" : ""}`;
  const drawerLinkClass = (to) =>
    `navbar__drawer-link${isNavItemActive(to) ? " navbar__drawer-link--active" : ""}`;

  return (
    <header className="navbar">
      <div className="navbar__inner">
        {/* Hamburger – mobile/tablet only */}
        <button
          ref={menuButtonRef}
          type="button"
          className="navbar__icon-btn navbar__toggle"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={openMenu}
        >
          <Menu size={22} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {/* Brand */}
        <Link to="/" className="navbar__brand" aria-label={`${BRAND_NAME} home`}>
          {BRAND_NAME}
        </Link>

        {/* Center links – desktop only */}
        <nav className="navbar__links" aria-label="Main navigation">
          <ul className="navbar__list">
            {NAV_LINKS.map(({ label, to, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={() => navLinkClass(to)}
                  aria-current={isNavItemActive(to) ? "page" : undefined}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right actions */}
        <div className="navbar__actions">
          <SearchForm
            id="navbar-search-desktop"
            className="navbar__search--desktop"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onSubmit={handleSearchSubmit}
          />

          <Link
            to="/wishlist"
            className="navbar__icon-btn navbar__action--desktop"
            aria-label="Wishlist"
          >
            <Heart size={22} strokeWidth={1.75} aria-hidden="true" />
          </Link>

          <Link
            to="/cart"
            className="navbar__icon-btn navbar__action--desktop"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
          >
            <ShoppingBag size={22} strokeWidth={1.75} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="navbar__badge" aria-hidden="true">
                {displayCount}
              </span>
            )}
          </Link>

          <Link
            to="/login"
            className="navbar__icon-btn navbar__action--desktop"
            aria-label="Login or account"
          >
            <User size={22} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Search row – mobile/tablet only */}
      <div className="navbar__search-row">
        <SearchForm
          id="navbar-search-mobile"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onSubmit={handleSearchSubmit}
        />
      </div>

      {/* Slide-out menu – mobile/tablet only */}
      <div
        className={`navbar__overlay${menuOpen ? " navbar__overlay--open" : ""}`}
        onClick={() => closeMenu(true)}
        aria-hidden="true"
      />
      <aside
        id="mobile-menu"
        ref={drawerRef}
        className={`navbar__drawer${menuOpen ? " navbar__drawer--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!menuOpen}
        onKeyDown={handleDrawerKeyDown}
      >
        <div className="navbar__drawer-header">
          <span className="navbar__drawer-title">{BRAND_NAME}</span>
          <button
            ref={closeButtonRef}
            type="button"
            className="navbar__icon-btn"
            aria-label="Close menu"
            onClick={() => closeMenu(true)}
          >
            <X size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Mobile navigation">
          <ul className="navbar__drawer-list">
            {NAV_LINKS.map(({ label, to, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={() => drawerLinkClass(to)}
                  aria-current={isNavItemActive(to) ? "page" : undefined}
                  onClick={() => closeMenu()}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          <ul className="navbar__drawer-list navbar__drawer-list--secondary">
            <li>
              <Link
                to="/wishlist"
                className="navbar__drawer-link navbar__drawer-link--icon"
                onClick={() => closeMenu()}
              >
                <Heart size={20} strokeWidth={1.75} aria-hidden="true" />
                Wishlist
              </Link>
            </li>
            <li>
              <Link
                to="/login"
                className="navbar__drawer-link navbar__drawer-link--icon"
                onClick={() => closeMenu()}
              >
                <User size={20} strokeWidth={1.75} aria-hidden="true" />
                Login / Account
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
    </header>
  );
}

export default Navbar;