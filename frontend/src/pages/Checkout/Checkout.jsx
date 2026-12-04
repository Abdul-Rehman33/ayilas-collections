import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Banknote, Check, ChevronLeft } from "lucide-react";
import "./Checkout.css";

/* ------------------------------------------------------------------
   This page owns NO cart or login state. It receives them as props:
   - cartItems: the same cart lines the Cart page uses
   - user:      the logged-in customer's profile, or null/undefined for guests

   Cart item: { id, slug, name, image, alt, size, price, quantity }
   User:      { id?, name?, phone?, email?, address?, city? }  (all optional)
------------------------------------------------------------------- */

// SAMPLE VALUE ONLY – keep it the same as the Cart page, then replace it
// with real shipping rules from your backend.
const SAMPLE_SHIPPING_PKR = 250;

/* Payment methods: add a new object here (e.g. { id: "card", ... }) and it
   appears as another option automatically. */
const PAYMENT_METHODS = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay in cash when your order is delivered.",
    icon: Banknote,
    enabled: true,
  },
];

const CITY_SUGGESTIONS = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Sialkot",
  "Gujranwala",
];

const EMPTY_VALUES = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  notes: "",
};

const formatPrice = (value) => `PKR ${Number(value).toLocaleString("en-US")}`;

/* ---------- Validation ---------- */

const PHONE_RE = /^(\+92|0092|92|0)?3\d{9}$/; // Pakistani mobile numbers
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const VALIDATORS = {
  name: (v) => {
    const value = v.trim();
    if (!value) return "Please enter your full name.";
    if (value.length < 2) return "Full name is too short.";
    return "";
  },
  phone: (v) => {
    const value = v.replace(/[\s\-()]/g, "");
    if (!value) return "Please enter your phone number.";
    if (!PHONE_RE.test(value))
      return "Please enter a valid mobile number, for example 0300 1234567.";
    return "";
  },
  email: (v) => {
    const value = v.trim();
    if (value && !EMAIL_RE.test(value)) return "Please enter a valid email address.";
    return "";
  },
  address: (v) => {
    const value = v.trim();
    if (!value) return "Please enter your complete shipping address.";
    if (value.length < 10)
      return "Please enter a more complete address (house, street, area).";
    return "";
  },
  city: (v) => (v.trim() ? "" : "Please enter your city."),
};

const validateAll = (values) => {
  const errors = {};
  Object.keys(VALIDATORS).forEach((field) => {
    const message = VALIDATORS[field](values[field]);
    if (message) errors[field] = message;
  });
  return errors;
};

/* ---------- Helpers ---------- */

const valuesFromUser = (user) =>
  user
    ? {
        name: user.name ?? user.fullName ?? "",
        phone: user.phone ?? "",
        email: user.email ?? "",
        address: user.address ?? "",
        city: user.city ?? "",
      }
    : {};

/*
  TEMPORARY frontend-only submission. It just waits 1.5s and returns a fake
  order reference. When your Express API exists, pass a real `onPlaceOrder`
  prop (an async function that POSTs the order) and this stays unused.
*/
const simulateOrderSubmission = () =>
  new Promise((resolve) => {
    setTimeout(
      () => resolve({ orderId: `AC-${Date.now().toString().slice(-8)}` }),
      1500
    );
  });

/* ------------------------------------------------------------------
   Reusable form field (input or textarea) with label, hint and error
------------------------------------------------------------------- */
function Field({
  id,
  label,
  optional = false,
  error,
  hint,
  as: Tag = "input",
  ...inputProps
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="checkout__field">
      <label htmlFor={id} className="checkout__label">
        {label}
        {optional && <span className="checkout__optional"> (optional)</span>}
      </label>
      <Tag
        id={id}
        name={id}
        className={`checkout__input${Tag === "textarea" ? " checkout__input--area" : ""}${
          error ? " checkout__input--error" : ""
        }`}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="checkout__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="checkout__error">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------
   One line of the order summary
------------------------------------------------------------------- */
function SummaryItem({ item }) {
  const { name, image, size, price, quantity } = item;
  return (
    <li className="co-item">
      <div className="co-item__media">
        <img
          className="co-item__image"
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="co-item__info">
        <p className="co-item__name">{name}</p>
        {size != null && <p className="co-item__meta">Size: {size} years</p>}
        <p className="co-item__meta">
          Qty: {quantity} × {formatPrice(price)}
        </p>
      </div>
      <p className="co-item__total">{formatPrice(price * quantity)}</p>
    </li>
  );
}

/**
 * Checkout – route element for /checkout
 * @param {Array}    cartItems     – existing cart lines (read only here)
 * @param {object}   user          – logged-in profile for prefill, or null (guest)
 * @param {number}   shippingCost  – PKR; defaults to a SAMPLE value
 * @param {function} onPlaceOrder  – async (order) => ({ orderId }); optional.
 *                                   Defaults to a frontend-only simulation.
 * @param {function} onOrderPlaced – (order) => void; use it to clear the cart
 */
function Checkout({
  cartItems = [],
  user = null,
  shippingCost = SAMPLE_SHIPPING_PKR,
  onPlaceOrder,
  onOrderPlaced,
}) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_VALUES,
    ...valuesFromUser(user),
  }));
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState(
    () => PAYMENT_METHODS.find((m) => m.enabled)?.id ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const formRef = useRef(null);
  const headingRef = useRef(null);
  const mountedRef = useRef(true);

  // Avoid setting state if the page is left while an order is "submitting".
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* If the profile arrives after the page opens, fill only the fields the
     customer hasn't typed into, so their edits are never overwritten. */
  const userKey = user ? user.id ?? user.email ?? "user" : null;
  useEffect(() => {
    if (!user) return;
    const profile = valuesFromUser(user);
    setValues((prev) => {
      const next = { ...prev };
      Object.keys(profile).forEach((key) => {
        if (!prev[key] && profile[key]) next[key] = profile[key];
      });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userKey]);

  // After a successful order, move focus to the confirmation heading.
  useEffect(() => {
    if (placedOrder) {
      window.scrollTo(0, 0);
      headingRef.current?.focus();
    }
  }, [placedOrder]);

  /* Totals are derived from the cart each render – no extra state. */
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const grandTotal = subtotal + shippingCost;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Validate a field when the customer leaves it (only if they typed something).
  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!VALIDATORS[name] || !value.trim()) return;
    setErrors((prev) => ({ ...prev, [name]: VALIDATORS[name](value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cartItems.length === 0) return;

    const nextErrors = validateAll(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      // Focus the first invalid field once the errors have rendered.
      requestAnimationFrame(() => {
        formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    const order = {
      customer: {
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        notes: values.notes.trim(),
      },
      items: cartItems.map(({ id, slug, name, size, price, quantity }) => ({
        id,
        slug,
        name,
        size,
        price,
        quantity,
      })),
      paymentMethod,
      subtotal,
      shippingCost,
      total: grandTotal,
      isGuest: !user,
      userId: user?.id ?? null,
    };

    setSubmitting(true);
    setSubmitError("");

    try {
      const result = await (onPlaceOrder ?? simulateOrderSubmission)(order);
      if (!mountedRef.current) return;
      setPlacedOrder({ orderId: result.orderId, order });
      onOrderPlaced?.(order); // e.g. let App.jsx clear the cart
    } catch (error) {
      if (mountedRef.current) {
        setSubmitError(
          "We couldn’t place your order. Please check your details and try again."
        );
      }
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  };

  /* ---------- Order placed ---------- */
  if (placedOrder) {
    const { orderId, order } = placedOrder;
    const method = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);
    return (
      <main className="checkout">
        <div className="checkout__inner">
          <div className="checkout__done">
            <div className="checkout__done-icon" aria-hidden="true">
              <Check size={32} strokeWidth={1.75} />
            </div>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="checkout__done-title"
            >
              Thank you, your order has been placed.
            </h1>
            <p className="checkout__done-text">
              Order reference: <strong>{orderId}</strong>
            </p>
            <dl className="checkout__done-details">
              <div>
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
              <div>
                <dt>Payment</dt>
                <dd>{method?.label ?? order.paymentMethod}</dd>
              </div>
              <div>
                <dt>Deliver to</dt>
                <dd>
                  {order.customer.name}, {order.customer.address},{" "}
                  {order.customer.city}
                </dd>
              </div>
            </dl>
            <Link to="/shop" className="checkout__btn checkout__btn--primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Empty cart (nothing to check out) ---------- */
  if (cartItems.length === 0) {
    return (
      <main className="checkout">
        <div className="checkout__inner">
          <div className="checkout__done">
            <h1 className="checkout__done-title">Your cart is empty.</h1>
            <p className="checkout__done-text">
              Add something to your cart before checking out.
            </p>
            <Link to="/shop" className="checkout__btn checkout__btn--primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Checkout form ---------- */
  return (
    <main className="checkout">
      <div className="checkout__inner">
        <Link to="/cart" className="checkout__back">
          <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
          Back to cart
        </Link>

        <header className="checkout__header">
          <h1 className="checkout__title">Checkout</h1>
          <p className="checkout__intro">
            {user ? (
              <>Your saved details are filled in below. You can edit them.</>
            ) : (
              <>
                You’re checking out as a guest, no account needed.{" "}
                <Link to="/login" className="checkout__login">
                  Have an account? Log in
                </Link>
              </>
            )}
          </p>
        </header>

        <div className="checkout__layout">
          {/* ---------- Form ---------- */}
          <form
            id="checkout-form"
            ref={formRef}
            className="checkout__form"
            onSubmit={handleSubmit}
            noValidate
          >
            {submitError && (
              <p className="checkout__alert" role="alert">
                {submitError}
              </p>
            )}

            <fieldset className="checkout__section" disabled={submitting}>
              <legend className="checkout__legend">Customer Information</legend>

              <div className="checkout__row">
                <Field
                  id="name"
                  label="Full Name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  error={errors.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                <Field
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="0300 1234567"
                  value={values.phone}
                  error={errors.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
              </div>

              <Field
                id="email"
                label="Email Address"
                optional
                type="email"
                autoComplete="email"
                value={values.email}
                error={errors.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />

              <Field
                id="address"
                label="Complete Shipping Address"
                as="textarea"
                rows={3}
                autoComplete="street-address"
                hint="House or flat number, street, area."
                value={values.address}
                error={errors.address}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />

              <Field
                id="city"
                label="City"
                type="text"
                autoComplete="address-level2"
                list="checkout-cities"
                value={values.city}
                error={errors.city}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              <datalist id="checkout-cities">
                {CITY_SUGGESTIONS.map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>

              <Field
                id="notes"
                label="Additional Order Notes"
                optional
                as="textarea"
                rows={3}
                maxLength={300}
                placeholder="Any special instructions for your order"
                value={values.notes}
                onChange={handleChange}
              />
            </fieldset>

            <fieldset className="checkout__section" disabled={submitting}>
              <legend className="checkout__legend">Payment Method</legend>

              <div className="checkout__payments">
                {PAYMENT_METHODS.map(
                  ({ id, label, description, icon: Icon, enabled }) => (
                    <label
                      key={id}
                      className={`checkout__payment${
                        paymentMethod === id ? " checkout__payment--selected" : ""
                      }${enabled ? "" : " checkout__payment--disabled"}`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={id}
                        className="checkout__radio"
                        checked={paymentMethod === id}
                        disabled={!enabled}
                        onChange={() => setPaymentMethod(id)}
                      />
                      <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                      <span className="checkout__payment-text">
                        <span className="checkout__payment-label">{label}</span>
                        <span className="checkout__payment-desc">{description}</span>
                      </span>
                    </label>
                  )
                )}
              </div>
            </fieldset>
          </form>

          {/* ---------- Order summary ---------- */}
          <aside className="checkout__summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title" className="checkout__summary-title">
              Order Summary
              <span className="checkout__summary-count">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </h2>

            <ul className="checkout__items">
              {cartItems.map((item) => (
                <SummaryItem key={item.id} item={item} />
              ))}
            </ul>

            <dl className="checkout__rows">
              <div className="checkout__row-line">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="checkout__row-line">
                <dt>Shipping (sample)</dt>
                <dd>{formatPrice(shippingCost)}</dd>
              </div>
              <div className="checkout__row-line checkout__row-line--total">
                <dt>Grand Total</dt>
                <dd>{formatPrice(grandTotal)}</dd>
              </div>
            </dl>

            {/* Lives outside the <form>, linked to it with the form attribute */}
            <button
              type="submit"
              form="checkout-form"
              className="checkout__btn checkout__btn--primary"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? (
                <>
                  <span className="checkout__spinner" aria-hidden="true" />
                  Placing Order…
                </>
              ) : (
                "Place Order"
              )}
            </button>
            <p className="checkout__note">
              Shipping shown is a sample value and may change.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;