import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { money, ProductCard } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { useShop } from "../store/ShopContext";

const promos: Record<string, { label: string; amount: (subtotal: number) => number }> = {
  NOVA10: { label: "10% off", amount: (s) => s * 0.1 },
  BUILD100: { label: "$100 off", amount: (s) => (s >= 1000 ? 100 : 0) },
};

export function CartPage() {
  const { lines, cartSubtotal, setQty, removeFromCart, clearCart, notify, products } = useShop();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);

  const shipping = cartSubtotal >= 99 || cartSubtotal === 0 ? 0 : 12;
  const discount = applied ? promos[applied].amount(cartSubtotal) : 0;
  const total = Math.max(0, cartSubtotal + shipping - discount);

  const recommendations = useMemo(() => products.filter((p) => !lines.some((l) => l.product.id === p.id)).slice(0, 4), [lines]);

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const key = code.trim().toUpperCase();
    if (!promos[key]) {
      notify("Code not valid", "Try NOVA10 or BUILD100.", "error");
      return;
    }
    if (key === "BUILD100" && cartSubtotal < 1000) {
      notify("Not quite there", "BUILD100 needs a $1,000 subtotal.", "error");
      return;
    }
    setApplied(key);
    notify("Promo applied", `${promos[key].label} has been added to your order.`, "success");
    setCode("");
  };

  if (lines.length === 0) {
    return (
      <div className="container">
        <div className="empty-state page-empty">
          <span><Icon name="cart" size={34} /></span>
          <h1>Your cart is empty</h1>
          <p>Looks like you haven't found your next upgrade yet. There's plenty to explore.</p>
          <Link to="/shop" className="button button-primary">Start shopping <Icon name="arrowRight" size={16} /></Link>
        </div>
        <section className="section"><div className="section-head"><div><span className="eyebrow">Popular right now</span><h2>Great places to start</h2></div></div><div className="product-grid">{recommendations.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div></section>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <div className="page-title-row">
        <div><span className="eyebrow">Almost there</span><h1>Your cart <span>({lines.length})</span></h1></div>
        <button className="text-link" onClick={() => { clearCart(); notify("Cart cleared", "All items have been removed.", "info"); }}>Clear cart</button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          <div className="cart-item-head"><span>Product</span><span>Quantity</span><span>Total</span></div>
          {lines.map(({ product, qty }) => (
            <article key={product.id} className="cart-item">
              <Link to="/products/$productId" params={{ productId: product.id }} className="cart-item-image"><ProductImage product={product} /></Link>
              <div className="cart-item-info">
                <span className="cart-item-brand">{product.brand} · {product.subcategory}</span>
                <Link to="/products/$productId" params={{ productId: product.id }} className="cart-item-name">{product.name}</Link>
                <span className="cart-item-price">{money(product.price)} each</span>
                <span className="in-stock"><i /> In stock</span>
              </div>
              <div className="qty-stepper">
                <button onClick={() => setQty(product.id, qty - 1)} aria-label="Decrease quantity"><Icon name="minus" size={15} /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(product.id, qty + 1)} disabled={qty >= product.stock} aria-label="Increase quantity"><Icon name="plus" size={15} /></button>
              </div>
              <strong className="cart-item-total">{money(product.price * qty)}</strong>
              <button className="cart-remove" onClick={() => removeFromCart(product.id)} aria-label={`Remove ${product.name}`}><Icon name="trash" size={18} /></button>
            </article>
          ))}

          <div className="cart-shipping-note"><Icon name="truck" size={18} /> {cartSubtotal >= 99 ? "Your order qualifies for free express shipping." : `Add ${money(99 - cartSubtotal)} more for free express shipping.`}</div>
          <Link to="/shop" className="continue-shopping"><Icon name="chevronLeft" size={16} /> Continue shopping</Link>
        </div>

        <aside className="order-summary">
          <h2>Order summary</h2>
          <div className="summary-row"><span>Subtotal ({lines.reduce((s, l) => s + l.qty, 0)} items)</span><strong>{money(cartSubtotal)}</strong></div>
          <div className="summary-row"><span>Shipping</span><strong>{shipping === 0 ? <span className="free">Free</span> : money(shipping)}</strong></div>
          {discount > 0 && <div className="summary-row discount"><span>Promo ({applied})</span><strong>-{money(discount)}</strong></div>}
          <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
          <small className="tax-note">Taxes calculated at checkout.</small>

          <form className="promo-form" onSubmit={applyPromo}>
            <label htmlFor="promo">Have a promo code?</label>
            <div><input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter code" /><button type="submit">Apply</button></div>
            {applied && <span className="applied-code"><Icon name="check" size={13} /> {applied} applied</span>}
          </form>

          <Link to="/checkout" className="button button-primary checkout-button">Checkout <Icon name="arrowRight" size={17} /></Link>
          <div className="summary-trust"><Icon name="lock" size={15} /> Secure checkout <span>·</span> <Icon name="shield" size={15} /> 3-year warranty</div>
          <div className="summary-payments"><span>VISA</span><span>MC</span><span>AMEX</span><span>PayPal</span><span>Apple Pay</span></div>
        </aside>
      </div>

      <section className="section"><div className="section-head"><div><span className="eyebrow">Frequently added</span><h2>You may also need</h2></div></div><div className="product-grid">{recommendations.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div></section>
    </div>
  );
}
