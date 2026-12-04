import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import "./Cart.css";

/* ------------------------------------------------------------------
   This page does NOT own any cart state. The cart lives in one place
   (App.jsx today, a CartContext later) and is passed in as props, so
   there is a single source of truth shared with the Navbar badge.

   Cart item shape:
   {
     id:        string  – unique line id, e.g. "p1-7" (productId + size)
     slug:      string  – product details URL: /product/:slug
     name:      string
     image:     string
     alt:       string
     size:      number | null – selected size in years (hidden when null)
     price:     number  – unit price in PKR
     quantity:  number  – 1 or more
   }
------------------------------------------------------------------- */
const MAX_QUANTITY = 10;

// SAMPLE VALUE ONLY – replace with real shipping rules from your backend.
const SAMPLE_SHIPPING_PKR = 250;

const formatPrice = (value) => `PKR ${Number(value).toLocaleString("en-US")}`;

/* ------------------------------------------------------------------
   CartItem (one row)
------------------------------------------------------------------- */
function CartItem({ item, onUpdateQuantity, onRemoveItem }) {
  const { id, slug, name, image, alt, size, price, quantity } = item;
  const lineTotal = price * quantity;

  return (
    <li className="cart-item">
      <Link
        to={`/product/${slug}`}
        className="cart-item__media"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          className="cart-item__image"
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="cart-item__info">
        <h3 className="cart-item__name">
          <Link to={`/product/${slug}`} className="cart-item__link">
            {name}
          </Link>
        </h3>
        {/* Items added without a size selection simply have no size line */}
        {size != null && (
          <p className="cart-item__meta">Size: {size} years</p>
        )}
        <p className="cart-item__meta">{formatPrice(price)} each</p>

        <button
          type="button"
          className="cart-item__remove"
          aria-label={`Remove ${name} from cart`}
          onClick={() => onRemoveItem(id)}
        >
          <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
          Remove
        </button>
      </div>

      <div
        className="cart-item__qty"
        role="group"
        aria-label={`Quantity for ${name}`}
      >
        <button
          type="button"
          className="cart-item__qty-btn"
          aria-label={`Decrease quantity of ${name}`}
          disabled={quantity <= 1}
          onClick={() => onUpdateQuantity(id, Math.max(1, quantity - 1))}
        >
          <Minus size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <output className="cart-item__qty-value" aria-live="polite">
          {quantity}
        </output>
        <button
          type="button"
          className="cart-item__qty-btn"
          aria-label={`Increase quantity of ${name}`}
          disabled={quantity >= MAX_QUANTITY}
          onClick={() =>
            onUpdateQuantity(id, Math.min(MAX_QUANTITY, quantity + 1))
          }
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <p className="cart-item__total">
        <span className="cart-item__sr-label">Item total: </span>
        {formatPrice(lineTotal)}
      </p>
    </li>
  );
}

/**
 * Cart – route element for /cart
 * @param {Array}    cartItems        – cart lines (see shape above)
 * @param {function} onUpdateQuantity – (itemId, newQuantity) => void
 * @param {function} onRemoveItem     – (itemId) => void
 * @param {number}   shippingCost     – PKR; defaults to a SAMPLE value
 */
function Cart({
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
  shippingCost = SAMPLE_SHIPPING_PKR,
}) {
  // Everything below is derived from props – no extra state to keep in sync.
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const grandTotal = subtotal + shippingCost;

  /* ---------- Empty cart ---------- */
  if (cartItems.length === 0) {
    return (
      <main className="cart">
        <div className="cart__inner">
          <div className="cart__empty">
            <div className="cart__empty-icon" aria-hidden="true">
              <ShoppingBag size={32} strokeWidth={1.5} />
            </div>
            <h1 className="cart__empty-title">Your cart is empty.</h1>
            <p className="cart__empty-text">
              Looks like you haven’t added anything yet. Explore our collection
              to find something for your little one.
            </p>
            <Link to="/shop" className="cart__btn cart__btn--primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Cart with items ---------- */
  return (
    <main className="cart">
      <div className="cart__inner">
        <header className="cart__header">
          <h1 className="cart__title">Your Shopping Cart</h1>
          <p className="cart__count" role="status">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </header>

        <div className="cart__layout">
          <section className="cart__items" aria-label="Cart items">
            <ul className="cart__list">
              {cartItems.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemoveItem={onRemoveItem}
                />
              ))}
            </ul>
          </section>

          <aside className="cart__summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title" className="cart__summary-title">
              Order Summary
            </h2>

            <dl className="cart__rows">
              <div className="cart__row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="cart__row">
                <dt>Shipping (sample)</dt>
                <dd>{formatPrice(shippingCost)}</dd>
              </div>
              <div className="cart__row cart__row--total">
                <dt>Grand Total</dt>
                <dd>{formatPrice(grandTotal)}</dd>
              </div>
            </dl>

            <p className="cart__note">
              Shipping shown is a sample value. The final amount will be
              confirmed at checkout.
            </p>

            <Link to="/checkout" className="cart__btn cart__btn--primary">
              Proceed to Checkout
            </Link>
            <Link to="/shop" className="cart__continue">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;