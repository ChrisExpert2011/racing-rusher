import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { categories } from "../data/products";
import { useShop } from "../store/ShopContext";
import { categoryPlaceholder } from "../lib/images";

export function CategoriesPage() {
  const { products } = useShop();
  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="chevronRight" size={13} /><span>Categories</span></nav>
      <div className="page-title-row"><div><span className="eyebrow">Browse the collection</span><h1>Find exactly what you need</h1><p>From complete systems to the parts that make them yours.</p></div></div>
      <div className="category-page-grid">
        {categories.map((c, i) => {
          const items = products.filter((p) => p.category === c.slug);
          return (
            <article className="category-feature" key={c.slug} style={{ animationDelay: `${i * 60}ms` }}>
              <Link to="/shop/$categorySlug" params={{ categorySlug: c.slug }} className="category-feature-image">
                <img src={c.image} alt={c.name} loading="lazy" onError={(e) => { e.currentTarget.src = categoryPlaceholder(c.name, c.color); }} />
                <span className="category-feature-count">{items.length} products</span>
              </Link>
              <div className="category-feature-body">
                <span className="category-dot" style={{ background: c.color }} />
                <h2>{c.name}</h2>
                <p>{c.tagline}</p>
                <div className="category-tags">{items.slice(0, 4).map((p) => <Link key={p.id} to="/products/$productId" params={{ productId: p.id }}>{p.subcategory}</Link>)}</div>
                <Link to="/shop/$categorySlug" params={{ categorySlug: c.slug }} className="text-link">Shop {c.name} <Icon name="arrowRight" size={15} /></Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
