import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { categories } from "../data/products";
import { useShop } from "../store/ShopContext";
import { Icon } from "./Icon";
import { ProductImage } from "./ProductImage";
import { money } from "./ProductCard";

const nav = [
  { label: "Home", to: "/" as const },
  { label: "Shop All", to: "/shop" as const },
  { label: "Categories", to: "/categories" as const },
  { label: "About", to: "/about" as const },
  { label: "Contact", to: "/contact" as const },
  { label: "Admin", to: "/admin" as const },
];

export function Header() {
  const { cartCount, query, setQuery, products } = useShop();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState(query);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => `${p.name} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase().includes(q)).slice(0, 5);
  }, [term]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(term.trim());
    setSearchOpen(false);
    setMobileOpen(false);
    void navigate({ to: "/shop" });
  };

  return (
    <header className="site-header">
      <div className="announcement">
        <div className="container announcement-inner">
          <span><Icon name="truck" size={14} /> Free express shipping on orders over $99</span>
          <span className="announcement-center"><Icon name="sparkles" size={14} /> Build week: save up to 20% on selected components</span>
          <span><Icon name="headset" size={14} /> Expert support, 7 days a week</span>
        </div>
      </div>

      <div className="container header-main">
        <button className="icon-button mobile-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <Icon name="menu" size={22} />
        </button>

        <Link to="/" className="brand" aria-label="NOVA Tech home">
          <span className="brand-mark"><Icon name="zap" size={20} fill="currentColor" /></span>
          <span className="brand-text">NOVA<span>TECH</span></span>
        </Link>

        <nav className="primary-nav" aria-label="Main navigation">
          {nav.map((item) => (
            <Link key={item.to} to={item.to} activeProps={{ className: "active" }} activeOptions={{ exact: item.to === "/" }}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <div className="header-search" ref={searchRef}>
            <form onSubmit={submitSearch} role="search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={term}
                placeholder="Search products..."
                aria-label="Search products"
                onChange={(e) => {
                  setTerm(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
              />
            </form>
            {searchOpen && term.trim() && (
              <div className="search-results">
                <div className="search-results-head">Matching products</div>
                {results.length === 0 && <p className="search-empty">No products found for “{term}”.</p>}
                {results.map((p) => (
                  <Link
                    key={p.id}
                    to="/products/$productId"
                    params={{ productId: p.id }}
                    className="search-result"
                    onClick={() => {
                      setSearchOpen(false);
                      setTerm("");
                    }}
                  >
                    <ProductImage product={p} className="search-result-image" />
                    <span>
                      <strong>{p.name}</strong>
                      <small>{p.subcategory}</small>
                    </span>
                    <b>{money(p.price)}</b>
                  </Link>
                ))}
                <button className="search-all" onClick={submitSearch}>
                  View all results <Icon name="arrowRight" size={15} />
                </button>
              </div>
            )}
          </div>

          <Link to="/wishlist" className="icon-button header-action" aria-label="Wishlist" title="Wishlist">
            <Icon name="heart" size={20} />
          </Link>
          <Link to="/cart" className="icon-button header-action cart-action" aria-label={`Cart with ${cartCount} items`} title="Cart">
            <Icon name="cart" size={20} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>
        </div>
      </div>

      <div className="mobile-category-strip">
        <div className="container">
          {categories.slice(0, 5).map((c) => (
            <Link key={c.slug} to="/shop/$categorySlug" params={{ categorySlug: c.slug }}>{c.name}</Link>
          ))}
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-backdrop" onClick={() => setMobileOpen(false)}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <span className="brand-text">NOVA<span>TECH</span></span>
              <button className="icon-button" onClick={() => setMobileOpen(false)} aria-label="Close menu"><Icon name="x" /></button>
            </div>
            <nav className="drawer-nav">
              {nav.map((item) => (
                <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}>
                  {item.label} <Icon name="chevronRight" size={16} />
                </Link>
              ))}
            </nav>
            <div className="drawer-section">Shop by category</div>
            <nav className="drawer-nav drawer-sub">
              {categories.map((c) => (
                <Link key={c.slug} to="/shop/$categorySlug" params={{ categorySlug: c.slug }} onClick={() => setMobileOpen(false)}>
                  {c.name} <Icon name="chevronRight" size={16} />
                </Link>
              ))}
            </nav>
            <div className="drawer-foot">
              <Link to="/cart" onClick={() => setMobileOpen(false)}><Icon name="cart" size={18} /> Cart ({cartCount})</Link>
              <Link to="/wishlist" onClick={() => setMobileOpen(false)}><Icon name="heart" size={18} /> Wishlist</Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
