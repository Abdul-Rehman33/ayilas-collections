import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import HeroSlider from "./components/HeroSlider/HeroSlider";
import FeaturedCategories from "./components/FeaturedCategories/FeaturedCategories";
import NewArrivals from "./components/NewArivals/NewArrivals";
import BestSellers from "./components/BestSellers/BestSellers";
import WhyChooseUs from "./components/WhyChooseUs/WhyChooseUs";
import PromotionalBanner from "./components/PromotionalBanner/PromotionalBanner";
import Footer from "./components/Footer/Footer";
import Shop from "./pages/Shop/Shop";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import About from "./pages/About/About";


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

function HomePage({ onAddToCart }) {
  return (
    <>
      <HeroSlider />
      <FeaturedCategories />
      <NewArrivals onAddToCart={onAddToCart} />
      <BestSellers onAddToCart={onAddToCart} />
      <PromotionalBanner />
      <WhyChooseUs />
    </>
  );
}

function App() {
  // Baad me yahan real cart count connect kar dena (Context / Redux etc.)
  const [cartItems, setCartItems] = useState([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product, size = null, qty = 1) => {
    const id = `${product._id}-${size ?? "none"}`;
    setCartItems((items) => {
      const existing = items.find((item) => item.id === id);
      if (existing) {
        return items.map((item) =>
          item.id === id
            ? { ...item, quantity: Math.min(10, item.quantity + qty) }
            : item
        );
      }
      return [
        ...items,
        {
          id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          alt: product.alt,
          size,
          price: product.price,
          quantity: qty,
        },
      ];
    });
  };

  const handleUpdateQuantity = (id, quantity) =>
    setCartItems((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity } : item))
    );

  const handleRemoveItem = (id) =>
    setCartItems((items) => items.filter((item) => item.id !== id));


  return (
    <BrowserRouter>
      <Navbar cartCount={cartCount} />

      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage onAddToCart={handleAddToCart} />}
          />
          <Route
            path="/shop"
            element={<Shop onAddToCart={handleAddToCart} />}
          />
          <Route
            path="/product/:slug"
            element={<ProductDetails onAddToCart={handleAddToCart} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
              />
            }
          />

          <Route
            path="/checkout"
            element={
              <Checkout
                cartItems={cartItems}
                // user={currentUser}  // add this once login exists
                onOrderPlaced={() => setCartItems([])}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/boys" element={<Navigate to="/shop?category=boys" replace />} />
          <Route path="/girls" element={<Navigate to="/shop?category=girls" replace />} />
          <Route path="/new-arrivals" element={<Placeholder title="New Arrivals" />} />
          <Route path="/wishlist" element={<Placeholder title="Wishlist" />} />
          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </main>


      <Footer />
    </BrowserRouter>
  );
}

export default App;