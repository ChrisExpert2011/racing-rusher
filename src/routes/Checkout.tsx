import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { money } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { useShop } from "../store/ShopContext";

type Form = {
  email: string; firstName: string; lastName: string; address: string; apartment: string;
  city: string; state: string; zip: string; phone: string;
  cardName: string; cardNumber: string; expiry: string; cvc: string;
};

const emptyForm: Form = { email: "", firstName: "", lastName: "", address: "", apartment: "", city: "", state: "", zip: "", phone: "", cardName: "", cardNumber: "", expiry: "", cvc: "" };

export function CheckoutPage() {
  const { lines, cartSubtotal, clearCart, notify, placeOrder } = useShop();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<Form>(emptyForm);
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<{ number: string; total: number; email: string } | null>(null);

  const shipping = shippingMethod === "express" ? 19 : cartSubtotal >= 99 ? 0 : 12;
  const total = cartSubtotal + shipping;

  const field = (key: keyof Form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((prev) => ({ ...prev, [key]: "" }));
    },
  });

  const validateShipping = () => {
    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!form.address.trim()) next.address = "Required";
    if (!form.city.trim()) next.city = "Required";
    if (!form.state.trim()) next.state = "Required";
    if (!form.zip.trim()) next.zip = "Required";
    setErrors(next);
    if (Object.keys(next).length) notify("Check your details", "Some shipping fields need attention.", "error");
    return Object.keys(next).length === 0;
  };

  const validatePayment = () => {
    const next: Record<string, string> = {};
    if (!form.cardName.trim()) next.cardName = "Required";
    if (form.cardNumber.replace(/\s/g, "").length < 15) next.cardNumber = "Enter a valid card number";
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) next.expiry = "Use MM/YY";
    if (form.cvc.length < 3) next.cvc = "Required";
    setErrors(next);
    if (Object.keys(next).length) notify("Check your payment details", "Some fields need attention.", "error");
    return Object.keys(next).length === 0;
  };

  const submitOrder = () => {
    const placed = placeOrder({
      customer: { name: `${form.firstName} ${form.lastName}`.trim(), email: form.email, address: form.address + (form.apartment ? `, ${form.apartment}` : ""), city: form.city, state: form.state, zip: form.zip },
      items: lines.map(({ product, qty }) => ({ id: product.id, name: product.name, price: product.price, qty, image: product.images[0] ?? "" })),
      subtotal: cartSubtotal,
      shipping,
      total,
    });
    setOrder({ number: placed.id, total: placed.total, email: form.email });
    clearCart();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (order) {
    return (
      <div className="container confirmation">
        <div className="confirmation-card">
          <span className="confirmation-icon"><Icon name="check" size={38} /></span>
          <span className="eyebrow">Order confirmed</span>
          <h1>Thanks for your order!</h1>
          <p>We've sent a confirmation to <strong>{order.email}</strong>. Your gear is being prepped and will ship within 1–2 business days.</p>
          <div className="confirmation-meta">
            <div><small>Order number</small><strong>{order.number}</strong></div>
            <div><small>Order total</small><strong>{money(order.total)}</strong></div>
            <div><small>Estimated delivery</small><strong>2–4 business days</strong></div>
          </div>
          <div className="confirmation-actions"><Link to="/shop" className="button button-primary">Continue shopping <Icon name="arrowRight" size={16} /></Link><Link to="/contact" className="button button-ghost">Need help?</Link></div>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container empty-state page-empty">
        <span><Icon name="cart" size={32} /></span>
        <h1>Nothing to check out</h1>
        <p>Add something to your cart first and we'll take it from there.</p>
        <Link to="/shop" className="button button-primary">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <div className="page-title-row"><div><span className="eyebrow">Secure checkout</span><h1>Almost yours</h1></div><Link to="/cart" className="text-link"><Icon name="chevronLeft" size={15} /> Back to cart</Link></div>

      <div className="checkout-steps">
        {["Shipping", "Payment", "Review"].map((label, i) => (
          <div key={label} className={`step ${step === i + 1 ? "active" : ""} ${step > i + 1 ? "done" : ""}`}>
            <span>{step > i + 1 ? <Icon name="check" size={15} /> : i + 1}</span><strong>{label}</strong>
          </div>
        ))}
      </div>

      <div className="checkout-layout">
        <div className="checkout-form-panel">
          {step === 1 && (
            <>
              <h2>Shipping information</h2>
              <p className="form-intro">Where should we send your order?</p>
              <div className="form-grid">
                <label className="full">Email address<input type="email" {...field("email")} placeholder="you@example.com" />{errors.email && <small className="field-error">{errors.email}</small>}</label>
                <label>First name<input {...field("firstName")} placeholder="Alex" />{errors.firstName && <small className="field-error">{errors.firstName}</small>}</label>
                <label>Last name<input {...field("lastName")} placeholder="Morgan" />{errors.lastName && <small className="field-error">{errors.lastName}</small>}</label>
                <label className="full">Street address<input {...field("address")} placeholder="123 Innovation Ave" />{errors.address && <small className="field-error">{errors.address}</small>}</label>
                <label className="full">Apartment, suite (optional)<input {...field("apartment")} placeholder="Suite 200" /></label>
                <label>City<input {...field("city")} placeholder="Austin" />{errors.city && <small className="field-error">{errors.city}</small>}</label>
                <label>State<input {...field("state")} placeholder="TX" />{errors.state && <small className="field-error">{errors.state}</small>}</label>
                <label>ZIP code<input {...field("zip")} placeholder="78701" />{errors.zip && <small className="field-error">{errors.zip}</small>}</label>
                <label>Phone (optional)<input {...field("phone")} placeholder="(555) 000-0000" /></label>
              </div>

              <h3 className="subsection-title">Delivery speed</h3>
              <div className="shipping-options">
                <label className={shippingMethod === "standard" ? "selected" : ""}><input type="radio" name="shipping" checked={shippingMethod === "standard"} onChange={() => setShippingMethod("standard")} /><span className="radio-dot" /><span><strong>Standard express</strong><small>2–4 business days</small></span><b>Free</b></label>
                <label className={shippingMethod === "express" ? "selected" : ""}><input type="radio" name="shipping" checked={shippingMethod === "express"} onChange={() => setShippingMethod("express")} /><span className="radio-dot" /><span><strong>Priority overnight</strong><small>Next business day</small></span><b>$19</b></label>
              </div>
              <button className="button button-primary step-button" onClick={() => { if (validateShipping()) { setStep(2); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>Continue to payment <Icon name="arrowRight" size={16} /></button>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Payment details</h2>
              <p className="form-intro">All transactions are encrypted and secure.</p>
              <div className="payment-methods"><span className="active"><Icon name="creditCard" size={18} /> Card</span><span onClick={() => notify("PayPal", "Card checkout is used in this demo.", "info")}><Icon name="lock" size={18} /> PayPal</span></div>
              <div className="form-grid">
                <label className="full">Name on card<input {...field("cardName")} placeholder="Alex Morgan" />{errors.cardName && <small className="field-error">{errors.cardName}</small>}</label>
                <label className="full">Card number<input inputMode="numeric" {...field("cardNumber")} placeholder="4242 4242 4242 4242" maxLength={19} />{errors.cardNumber && <small className="field-error">{errors.cardNumber}</small>}</label>
                <label>Expiry date<input {...field("expiry")} placeholder="MM/YY" maxLength={5} />{errors.expiry && <small className="field-error">{errors.expiry}</small>}</label>
                <label>Security code<input inputMode="numeric" {...field("cvc")} placeholder="123" maxLength={4} />{errors.cvc && <small className="field-error">{errors.cvc}</small>}</label>
              </div>
              <div className="secure-note"><Icon name="lock" size={17} /> Your payment details are protected with 256-bit encryption.</div>
              <div className="step-actions"><button className="button button-ghost" onClick={() => setStep(1)}><Icon name="chevronLeft" size={16} /> Back</button><button className="button button-primary" onClick={() => { if (validatePayment()) { setStep(3); window.scrollTo({ top: 0, behavior: "smooth" }); } }}>Review order <Icon name="arrowRight" size={16} /></button></div>
            </>
          )}

          {step === 3 && (
            <>
              <h2>Review your order</h2>
              <p className="form-intro">One last look before we make it official.</p>
              <div className="review-block"><div className="review-block-head"><h3>Shipping to</h3><button onClick={() => setStep(1)}>Edit</button></div><p><strong>{form.firstName} {form.lastName}</strong><br />{form.address}{form.apartment ? `, ${form.apartment}` : ""}<br />{form.city}, {form.state} {form.zip}<br />{form.email}{form.phone ? ` · ${form.phone}` : ""}</p></div>
              <div className="review-block"><div className="review-block-head"><h3>Payment</h3><button onClick={() => setStep(2)}>Edit</button></div><p>Card ending in <strong>{form.cardNumber.replace(/\s/g, "").slice(-4)}</strong> · {shippingMethod === "express" ? "Priority overnight" : "Standard express"}</p></div>
              <div className="review-items">{lines.map(({ product, qty }) => <div key={product.id}><ProductImage product={product} className="review-item-image" /><span><strong>{product.name}</strong><small>Qty {qty}</small></span><b>{money(product.price * qty)}</b></div>)}</div>
              <button className="button button-primary step-button" onClick={submitOrder}><Icon name="lock" size={17} /> Place order · {money(total)}</button>
              <div className="step-actions center"><button className="text-link" onClick={() => setStep(2)}>Back to payment</button></div>
            </>
          )}
        </div>

        <aside className="order-summary checkout-summary">
          <h2>Your order</h2>
          {lines.map(({ product, qty }) => (
            <div className="summary-item" key={product.id}><ProductImage product={product} className="summary-item-image" /><span><strong>{product.name}</strong><small>Qty {qty}</small></span><b>{money(product.price * qty)}</b></div>
          ))}
          <div className="summary-row"><span>Subtotal</span><strong>{money(cartSubtotal)}</strong></div>
          <div className="summary-row"><span>Shipping</span><strong>{shipping === 0 ? <span className="free">Free</span> : money(shipping)}</strong></div>
          <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
          <div className="summary-trust"><Icon name="lock" size={15} /> Encrypted & secure <span>·</span> <Icon name="shield" size={15} /> 3-year warranty</div>
        </aside>
      </div>
    </div>
  );
}
