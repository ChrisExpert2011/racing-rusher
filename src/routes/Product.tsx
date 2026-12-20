import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { money, ProductCard, Stars } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { useShop } from "../store/ShopContext";

type Tab = "overview" | "specs" | "reviews";

export function ProductPage() {
  const { productId } = useParams({ strict: false }) as { productId: string };
  const { products, addToCart, toggleWishlist, isWishlisted, notify } = useShop();
  const product = products.find((p) => p.id === productId);
  const navigate = useNavigate();
  const [imageIndex, setImageIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    setImageIndex(0);
    setQty(1);
    setTab("overview");
  }, [productId]);

  if (!product) {
    return (
      <div className="container empty-state page-empty">
        <span><Icon name="package" size={30} /></span>
        <h1>Product not found</h1>
        <p>That product may have been moved or discontinued.</p>
        <Link to="/shop" className="button button-primary">Back to shop</Link>
      </div>
    );
  }

  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const saved = isWishlisted(product.id);
  const related = products.filter((p) => p.id !== product.id && p.category === product.category).concat(products.filter((p) => p.id !== product.id && p.category !== product.category)).slice(0, 4);

  const buyNow = () => {
    addToCart(product.id, qty);
    void navigate({ to: "/cart" });
  };

  return (
    <div className="product-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevronRight" size={13} />
        <Link to="/shop">Shop</Link><Icon name="chevronRight" size={13} />
        <Link to="/shop/$categorySlug" params={{ categorySlug: product.category }} className="capitalize">{product.category}</Link>
        <Icon name="chevronRight" size={13} /><span>{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="gallery">
          <div className="gallery-main">
            <ProductImage product={product} src={product.images[imageIndex]} eager />
            {product.badge && <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
            {discount > 0 && <span className="badge badge-sale gallery-sale">-{discount}%</span>}
          </div>
          <div className="gallery-thumbs">
            {product.images.map((src, i) => (
              <button key={src + i} className={i === imageIndex ? "active" : ""} onClick={() => setImageIndex(i)} aria-label={`View image ${i + 1}`}>
                <ProductImage product={product} src={src} />
              </button>
            ))}
          </div>
        </div>

        <div className="product-info">
          <div className="product-info-top">
            <span className="eyebrow">{product.brand} · {product.subcategory}</span>
            <button className={`icon-button wishlist-button ${saved ? "is-active" : ""}`} onClick={() => toggleWishlist(product.id)} aria-label="Toggle wishlist">
              <Icon name="heart" size={21} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
          <h1>{product.name}</h1>
          <Stars rating={product.rating} count={product.reviewCount} />
          <div className="detail-price">
            <strong>{money(product.price)}</strong>
            {product.oldPrice && <><s>{money(product.oldPrice)}</s><span className="save-pill">Save {money(product.oldPrice - product.price)}</span></>}
          </div>
          <p className="detail-description">{product.description}</p>

          <ul className="highlight-list">
            {product.highlights.map((h) => <li key={h}><Icon name="checkCircle" size={16} /> {h}</li>)}
          </ul>

          <div className="purchase-row">
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
            </div>
            <button className="button button-primary add-large" onClick={() => addToCart(product.id, qty)} disabled={product.stock <= 0}>
              <Icon name="cart" size={18} /> {product.stock > 0 ? "Add to cart" : "Out of stock"}
            </button>
          </div>
          <button className="button button-outline buy-now" onClick={buyNow} disabled={product.stock <= 0}>Buy it now <Icon name="arrowRight" size={17} /></button>

          <div className="stock-line">
            {product.stock > 0 ? <>
              <span className="in-stock"><i /> In stock — {product.stock} available</span>
              <span><Icon name="truck" size={15} /> Free express delivery</span>
            </> : <span className="out-stock">Currently out of stock</span>}
          </div>

          <div className="assurance">
            <div><Icon name="shield" size={20} /><span><strong>3-year warranty</strong><small>Full parts & labour cover</small></span></div>
            <div><Icon name="refresh" size={20} /><span><strong>30-day returns</strong><small>Easy, no-hassle process</small></span></div>
            <div><Icon name="lock" size={20} /><span><strong>Secure checkout</strong><small>Encrypted payments</small></span></div>
          </div>
        </div>
      </div>

      <section className="detail-tabs">
        <div className="tab-list" role="tablist" aria-label="Product details">
          <button role="tab" aria-selected={tab === "overview"} className={tab === "overview" ? "active" : ""} onClick={() => setTab("overview")}>Overview</button>
          <button role="tab" aria-selected={tab === "specs"} className={tab === "specs" ? "active" : ""} onClick={() => setTab("specs")}>Specifications</button>
          <button role="tab" aria-selected={tab === "reviews"} className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}>Reviews ({product.reviewCount})</button>
        </div>

        <div className="tab-panel">
          {tab === "overview" && (
            <div className="overview-panel">
              <div><h3>Why you'll love it</h3><p>{product.description}</p><p>Every {product.brand} product is inspected by our technicians before it ships, so you can be confident it will work perfectly from the moment it arrives.</p></div>
              <div className="spec-quick">
                {product.specs.slice(0, 4).map((s) => <div key={s.label}><small>{s.label}</small><strong>{s.value}</strong></div>)}
              </div>
            </div>
          )}
          {tab === "specs" && (
            <div className="spec-table">
              {product.specs.map((s) => <div key={s.label}><span>{s.label}</span><strong>{s.value}</strong></div>)}
            </div>
          )}
          {tab === "reviews" && (
            <div className="reviews-panel">
              <div className="reviews-summary">
                <strong>{product.rating.toFixed(1)}</strong>
                <Stars rating={product.rating} compact />
                <span>From {product.reviewCount} verified buyers</span>
              </div>
              <div className="review-list">
                {product.reviews.length === 0 && <p>No reviews yet. Be the first to share your thoughts.</p>}
                {product.reviews.map((r) => (
                  <article key={r.author + r.date} className="review">
                    <div className="review-head"><span className="review-avatar">{r.author.charAt(0)}</span><div><strong>{r.author}</strong><small>{new Date(r.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</small></div><Stars rating={r.rating} compact /></div>
                    <h4>{r.title}</h4>
                    <p>{r.body}</p>
                  </article>
                ))}
                <button className="button button-outline" onClick={() => notify("Thanks for your interest", "Review submission will be available after purchase.", "info")}>Write a review</button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section related-section">
        <div className="section-head"><div><span className="eyebrow">You might also like</span><h2>Complete your setup</h2></div><Link to="/shop" className="text-link">See everything <Icon name="arrowRight" size={16} /></Link></div>
        <div className="product-grid">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
      </section>
    </div>
  );
}
