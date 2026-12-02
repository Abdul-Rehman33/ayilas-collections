import { BrowserRouter, Routes, Route, useSearchParams } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import HeroSlider from "./components/HeroSlider/HeroSlider";
import FeaturedCategories from "./components/FeaturedCategories/FeaturedCategories";
import NewArrivals from "./components/NewArrivals/NewArrivals";

/* Temporary placeholder – jab real pages ban jayein to inko replace kar dena */
function Placeholder({ title, subtitle }) {
  return (
    <section style={{ padding: "48px 24px", textAlign: "center" }}>
      <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 600 }}>{title}</h1>
      {subtitle && (
        <p style={{ marginTop: "8px", color: "#6b6b6b" }}>{subtitle}</p>
      )}
    </section>
  );
}

function HomePage() {
  return (
    <>
      <HeroSlider />
      <FeaturedCategories />
      <NewArrivals />
    </>
  );
}

function ShopPage() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category")?.trim();
  const search = searchParams.get("search")?.trim();

  const subtitle = search
    ? `Search results for "${search}"`
    : category
      ? `Category: ${category.replace(/-/g, " ")}`
      : null;

  return <Placeholder title="Shop" subtitle={subtitle} />;
}

function App() {
  // Baad me yahan real cart count connect kar dena (Context / Redux etc.)
  const cartCount = 0;

  return (
    <BrowserRouter>
      <Navbar cartCount={cartCount} />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/boys" element={<Placeholder title="Boys" />} />
          <Route path="/girls" element={<Placeholder title="Girls" />} />
          <Route path="/new-arrivals" element={<Placeholder title="New Arrivals" />} />
          <Route path="/wishlist" element={<Placeholder title="Wishlist" />} />
          <Route path="/cart" element={<Placeholder title="Cart" />} />
          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;