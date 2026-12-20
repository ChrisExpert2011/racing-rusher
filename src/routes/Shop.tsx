import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { categories } from "../data/products";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { useShop } from "../store/ShopContext";

type Sort = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

export function ShopPage() {
  const params = useParams({ strict: false }) as { categorySlug?: string };
  const categorySlug = params.categorySlug;
  const { query, setQuery, products } = useShop();
  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))).sort(), [products]);
  const navigate = useNavigate();
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(3500);
  const [sort, setSort] = useState<Sort>("featured");
  const [inStock, setInStock] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visible, setVisible] = useState(12);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (categorySlug && p.category !== categorySlug) return false;
      if (q && !`${p.name} ${p.brand} ${p.category} ${p.subcategory} ${p.description}`.toLowerCase().includes(q)) return false;
      if (selectedBrands.length && !selectedBrands.includes(p.brand)) return false;
      if (p.price > maxPrice) return false;
      if (inStock && p.stock <= 0) return false;
      return true;
    });
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
      case "newest": list = [...list].sort((a, b) => (b.badge === "New" ? 1 : 0) - (a.badge === "New" ? 1 : 0)); break;
      default: break;
    }
    return list;
  }, [categorySlug, query, selectedBrands, maxPrice, sort, inStock]);

  const hasFilters = Boolean(categorySlug || query || selectedBrands.length || maxPrice < 3500 || inStock);

  const clearAll = () => {
    setSelectedBrands([]);
    setMaxPrice(3500);
    setInStock(false);
    setSort("featured");
    setQuery("");
    setVisible(12);
    void navigate({ to: "/shop" });
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) => (prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]));
    setVisible(12);
  };

  return (
    <div className="shop-page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><Icon name="chevronRight" size={13} />
        <Link to="/shop">Shop</Link>
        {activeCategory && <><Icon name="chevronRight" size={13} /><span>{activeCategory.name}</span></>}
      </nav>

      <div className="shop-heading">
        <div>
          <span className="eyebrow">The NOVA collection</span>
          <h1>{activeCategory ? activeCategory.name : query ? `Results for “${query}”` : "Shop all gear"}</h1>
          <p>{activeCategory ? activeCategory.tagline : "Premium hardware, carefully selected and ready to ship."}</p>
        </div>
        <span className="result-count">{filtered.length} product{filtered.length === 1 ? "" : "s"}</span>
      </div>

      <div className="shop-toolbar">
        <button className="filter-toggle" onClick={() => setFiltersOpen((v) => !v)}><Icon name="sliders" size={17} /> Filters {hasFilters && <span className="filter-dot" />}</button>
        <div className="toolbar-right">
          <label className="sort-select">
            <span>Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="newest">Newest</option>
            </select>
            <Icon name="chevronDown" size={15} />
          </label>
          <div className="view-toggle" aria-label="View style">
            <button className={view === "grid" ? "active" : ""} onClick={() => setView("grid")} aria-label="Grid view"><Icon name="grid" size={17} /></button>
            <button className={view === "list" ? "active" : ""} onClick={() => setView("list")} aria-label="List view"><Icon name="list" size={17} /></button>
          </div>
        </div>
      </div>

      <div className="shop-layout">
        <aside className={`filters ${filtersOpen ? "open" : ""}`}>
          <div className="filters-head"><strong>Filters</strong>{hasFilters && <button onClick={clearAll}>Clear all</button>}</div>

          <div className="filter-group">
            <h3>Category</h3>
            <div className="filter-options">
              <Link to="/shop" className={!categorySlug ? "selected" : ""}>All products <span>{products.length}</span></Link>
              {categories.map((c) => (
                <Link key={c.slug} to="/shop/$categorySlug" params={{ categorySlug: c.slug }} className={categorySlug === c.slug ? "selected" : ""}>
                  {c.name} <span>{products.filter((p) => p.category === c.slug).length}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Price range</h3>
            <input type="range" min="100" max="3500" step="50" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" />
            <div className="range-labels"><span>$100</span><strong>Up to ${maxPrice.toLocaleString()}</strong></div>
          </div>

          <div className="filter-group">
            <h3>Brand</h3>
            <div className="checkbox-list">
              {brands.map((brand) => (
                <label key={brand}>
                  <input type="checkbox" checked={selectedBrands.includes(brand)} onChange={() => toggleBrand(brand)} />
                  <span className="checkbox-box"><Icon name="check" size={12} /></span>
                  {brand}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Availability</h3>
            <label className="switch-row">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
              <span className="switch" />
              In stock only
            </label>
          </div>

          <div className="filter-promo">
            <Icon name="headset" size={22} />
            <strong>Need a hand?</strong>
            <p>Our build experts can help you choose the right parts.</p>
            <Link to="/contact">Talk to an expert <Icon name="arrowRight" size={14} /></Link>
          </div>
        </aside>

        <div className="shop-results">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <span><Icon name="search" size={30} /></span>
              <h2>No products found</h2>
              <p>Try removing a filter or searching for something else.</p>
              <button className="button button-primary" onClick={clearAll}>Clear all filters</button>
            </div>
          ) : (
            <>
              <div className={`product-grid ${view === "list" ? "list-view" : ""}`}>
                {filtered.slice(0, visible).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
              {visible < filtered.length && (
                <div className="center-action"><button className="button button-ghost" onClick={() => setVisible((v) => v + 12)}>Load more products <Icon name="chevronDown" size={16} /></button></div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
