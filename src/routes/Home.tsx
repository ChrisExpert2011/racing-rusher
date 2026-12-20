import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { categories } from "../data/products";
import { Icon } from "../components/Icon";
import { ProductCard, money } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { categoryPlaceholder } from "../lib/images";
import { useShop } from "../store/ShopContext";

type Tab = "popular" | "new" | "deals";

function useCountdown(target: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    hours: String(Math.floor(diff / 3_600_000)).padStart(2, "0"),
    minutes: String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, "0"),
    seconds: String(Math.floor((diff % 60_000) / 1000)).padStart(2, "0"),
  };
}

export function HomePage() {
  const { products } = useShop();
  const heroProduct = products.find((p) => p.id === "nova-blade-16") ?? products[0];
  const dealProduct = products.find((p) => p.id === "vision-27-oled") ?? products.find((p) => p.oldPrice) ?? products[0];
  const [tab, setTab] = useState<Tab>("popular");
  const [dealEnds] = useState(() => Date.now() + 8 * 3_600_000 + 42 * 60_000);
  const time = useCountdown(dealEnds);

  const shown = tab === "popular"
    ? [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 8)
    : tab === "new"
      ? products.filter((p) => p.badge === "New" || p.badge === "Elite").slice(0, 8)
      : products.filter((p) => p.oldPrice).slice(0, 8);

  return (
    <>
      <section className="hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow"><Icon name="sparkles" size={14} /> The 2026 collection is here</span>
            <h1>Build something<br /><span>extraordinary.</span></h1>
            <p>High-performance laptops, components and setups for people who refuse to settle. Curated by experts, built to last, backed by real support.</p>
            <div className="hero-actions">
              <Link to="/shop" className="button button-primary">Shop all gear <Icon name="arrowRight" size={17} /></Link>
              <Link to="/categories" className="button button-ghost">Explore categories <Icon name="arrowUpRight" size={17} /></Link>
            </div>
            <div className="hero-proof">
              <div><strong>24k+</strong><span>Happy builders</span></div>
              <div><strong>4.9/5</strong><span>Average rating</span></div>
              <div><strong>3 yr</strong><span>Standard warranty</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-main">
              {heroProduct && <ProductImage product={heroProduct} eager />}
              <div className="hero-image-label"><span>Flagship</span><strong>{heroProduct?.name ?? "NOVA gear"}</strong></div>
            </div>
            <div className="hero-float hero-float-top">
              <span className="float-icon"><Icon name="zap" size={18} fill="currentColor" /></span>
              <span><small>Next-gen performance</small><strong>RTX 4080 inside</strong></span>
            </div>
            <div className="hero-float hero-float-bottom">
              <span className="float-icon float-icon-cyan"><Icon name="truck" size={18} /></span>
              <span><small>Free express delivery</small><strong>On orders over $99</strong></span>
            </div>
            <div className="hero-ring" />
          </div>
        </div>
      </section>

      <section className="trust-bar">
        <div className="container trust-grid">
          <div><span><Icon name="truck" size={22} /></span><strong>Fast, free shipping</strong><small>On orders over $99</small></div>
          <div><span><Icon name="shield" size={22} /></span><strong>Buy with confidence</strong><small>3-year warranty</small></div>
          <div><span><Icon name="refresh" size={22} /></span><strong>Easy 30-day returns</strong><small>No questions asked</small></div>
          <div><span><Icon name="headset" size={22} /></span><strong>Real human support</strong><small>7 days a week</small></div>
        </div>
      </section>

      <section className="section categories-section">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">Find your fit</span><h2>Shop by category</h2><p>Everything you need, from complete systems to the smallest upgrade.</p></div>
            <Link to="/categories" className="text-link">View all categories <Icon name="arrowRight" size={16} /></Link>
          </div>
          <div className="category-grid">
            {categories.map((c, i) => (
              <Link key={c.slug} to="/shop/$categorySlug" params={{ categorySlug: c.slug }} className="category-card" style={{ animationDelay: `${i * 55}ms` }}>
                <img src={c.image} alt="" onError={(e) => { e.currentTarget.src = categoryPlaceholder(c.name, c.color); }} loading="lazy" />
                <div className="category-overlay" />
                <div className="category-copy">
                  <span className="category-count">{products.filter((p) => p.category === c.slug).length} products</span>
                  <h3>{c.name}</h3>
                  <p>{c.tagline}</p>
                </div>
                <span className="category-arrow"><Icon name="arrowUpRight" size={18} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section products-section">
        <div className="container">
          <div className="section-head section-head-tabs">
            <div><span className="eyebrow">Handpicked for you</span><h2>Featured gear</h2></div>
            <div className="tab-list" role="tablist" aria-label="Featured products">
              <button role="tab" aria-selected={tab === "popular"} className={tab === "popular" ? "active" : ""} onClick={() => setTab("popular")}>Best sellers</button>
              <button role="tab" aria-selected={tab === "new"} className={tab === "new" ? "active" : ""} onClick={() => setTab("new")}>New arrivals</button>
              <button role="tab" aria-selected={tab === "deals"} className={tab === "deals" ? "active" : ""} onClick={() => setTab("deals")}>On sale</button>
            </div>
          </div>
          <div className="product-grid">
            {shown.map((p, i) => <ProductCard key={`${tab}-${p.id}`} product={p} index={i} />)}
          </div>
          <div className="center-action"><Link to="/shop" className="button button-ghost">Browse all products <Icon name="arrowRight" size={16} /></Link></div>
        </div>
      </section>

      {dealProduct && (
      <section className="section deal-section">
        <div className="container">
          <div className="deal-panel">
            <div className="deal-copy">
              <span className="eyebrow"><Icon name="tag" size={14} /> Limited-time deal</span>
              <h2>{dealProduct.name}.<br /><span>{dealProduct.oldPrice ? `Now ${money(dealProduct.oldPrice - dealProduct.price)} less.` : "A deal worth grabbing."}</span></h2>
              <p>{dealProduct.description}</p>
              <div className="countdown">
                <div><strong>{time.hours}</strong><small>Hours</small></div>
                <span>:</span>
                <div><strong>{time.minutes}</strong><small>Mins</small></div>
                <span>:</span>
                <div><strong>{time.seconds}</strong><small>Secs</small></div>
              </div>
              <div className="deal-buy">
                <strong>{money(dealProduct.price)}</strong>{dealProduct.oldPrice && <s>{money(dealProduct.oldPrice)}</s>}
                <Link to="/products/$productId" params={{ productId: dealProduct.id }} className="button button-primary">Grab the deal <Icon name="arrowRight" size={16} /></Link>
              </div>
            </div>
            <div className="deal-visual">
              <div className="deal-image"><ProductImage product={dealProduct} /></div>
              {dealProduct.oldPrice && <span className="deal-sticker">Save {money(dealProduct.oldPrice - dealProduct.price)}</span>}
            </div>
          </div>
        </div>
      </section>
      )}

      <section className="section builder-section">
        <div className="container">
          <div className="builder-panel">
            <div className="builder-icon"><Icon name="cpu" size={34} /></div>
            <div>
              <span className="eyebrow">Not sure where to start?</span>
              <h2>Let's build your dream machine.</h2>
              <p>Tell us your budget and goals. Our technicians will spec the perfect rig, assemble it, test it and ship it ready to play.</p>
            </div>
            <Link to="/contact" className="button button-light">Start a build consultation <Icon name="arrowRight" size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="section testimonials-section">
        <div className="container">
          <div className="section-head">
            <div><span className="eyebrow">Real builders, real results</span><h2>What our community says</h2></div>
          </div>
          <div className="testimonial-grid">
            {[
              { quote: "I described my budget and the games I play, and they spec'd a rig that absolutely flies. Zero bloat, every dollar well spent.", name: "Jordan M.", role: "Forge Rig RTX owner" },
              { quote: "The Blade 16 arrived a day early and the packaging was excellent. This is easily the best laptop I've ever owned.", name: "Priya S.", role: "NOVA Blade 16 owner" },
              { quote: "Had a question about compatibility at 10pm and a real person answered in minutes. That's the kind of service I keep coming back for.", name: "Alex R.", role: "Returning customer" },
            ].map((t) => (
              <article className="testimonial" key={t.name}>
                <Icon name="quote" size={26} className="quote-mark" />
                <div className="testimonial-stars"><Icon name="star" size={15} fill="currentColor" /><Icon name="star" size={15} fill="currentColor" /><Icon name="star" size={15} fill="currentColor" /><Icon name="star" size={15} fill="currentColor" /><Icon name="star" size={15} fill="currentColor" /></div>
                <p>“{t.quote}”</p>
                <div className="testimonial-author"><span>{t.name.charAt(0)}</span><div><strong>{t.name}</strong><small>{t.role}</small></div></div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
