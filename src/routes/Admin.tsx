import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { money } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { categories, type Product } from "../data/products";
import { useShop, type OrderStatus } from "../store/ShopContext";

type Tab = "overview" | "products" | "orders";
type Draft = {
  id: string; name: string; brand: string; category: string; subcategory: string;
  price: string; oldPrice: string; stock: string; badge: "" | "New" | "Hot" | "Deal" | "Elite";
  image: string; description: string; highlights: string;
};

const blank: Draft = { id: "", name: "", brand: "NOVA", category: "laptops", subcategory: "", price: "", oldPrice: "", stock: "10", badge: "New", image: "", description: "", highlights: "" };

function toDraft(p?: Product): Draft {
  if (!p) return { ...blank };
  return { id: p.id, name: p.name, brand: p.brand, category: p.category, subcategory: p.subcategory, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : "", stock: String(p.stock), badge: p.badge ?? "", image: p.images[0] ?? "", description: p.description, highlights: p.highlights.join(", ") };
}

function fromDraft(d: Draft, existing?: Product): Product | null {
  const price = Number(d.price);
  const stock = Number(d.stock);
  const oldPrice = d.oldPrice ? Number(d.oldPrice) : undefined;
  if (!d.name.trim() || !d.brand.trim() || !d.subcategory.trim() || !d.description.trim()) return null;
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(stock) || stock < 0) return null;
  if (oldPrice !== undefined && (!Number.isFinite(oldPrice) || oldPrice <= price)) return null;
  const id = d.id.trim() || d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  if (!id) return null;
  return {
    id,
    name: d.name.trim(),
    brand: d.brand.trim(),
    category: d.category,
    subcategory: d.subcategory.trim(),
    price,
    oldPrice,
    rating: existing?.rating ?? 4.8,
    reviewCount: existing?.reviewCount ?? 0,
    images: [d.image.trim() || existing?.images[0] || "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80"],
    badge: d.badge || undefined,
    stock,
    color: existing?.color ?? "#5b8cff",
    description: d.description.trim(),
    highlights: d.highlights.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 6),
    specs: existing?.specs ?? [{ label: "Brand", value: d.brand.trim() }, { label: "Category", value: d.subcategory.trim() }],
    reviews: existing?.reviews ?? [],
  };
}

const statuses: OrderStatus[] = ["Processing", "Shipped", "Delivered", "Cancelled"];

export function AdminPage() {
  const { products, orders, adminAuthed, adminLogin, adminLogout, saveProduct, deleteProduct, updateOrderStatus, resetCatalog, notify } = useShop();
  const [tab, setTab] = useState<Tab>("overview");
  const [password, setPassword] = useState("");
  const [draft, setDraft] = useState<Draft>({ ...blank });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
  const pending = orders.filter((o) => o.status === "Processing").length;

  const visibleProducts = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return products.filter((p) => !q || `${p.name} ${p.brand} ${p.category} ${p.subcategory}`.toLowerCase().includes(q));
  }, [products, filter]);

  if (!adminAuthed) {
    return (
      <div className="container admin-page">
        <div className="admin-login">
          <span className="admin-login-icon"><Icon name="lock" size={28} /></span>
          <span className="eyebrow">Staff access</span>
          <h1>Admin panel</h1>
          <p>Sign in to manage products and orders. This demo uses local browser storage (no real backend).</p>
          <form onSubmit={(e) => { e.preventDefault(); adminLogin(password); }} className="admin-login-form">
            <label>
              <span>Password</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" />
            </label>
            <button className="button button-primary" type="submit">Sign in <Icon name="arrowRight" size={16} /></button>
          </form>
          <p className="admin-hint">Demo password: <code>nova2026</code></p>
        </div>
      </div>
    );
  }

  const startEdit = (p: Product) => { setEditingId(p.id); setDraft(toDraft(p)); setTab("products"); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const startNew = () => { setEditingId(null); setDraft({ ...blank }); setTab("products"); };

  const submitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingId ? products.find((p) => p.id === editingId) : undefined;
    const product = fromDraft(draft, existing);
    if (!product) { notify("Check the form", "Name, brand, category, price, stock and description are required. Old price must be higher than price.", "error"); return; }
    if (!editingId && products.some((p) => p.id === product.id)) { notify("ID already exists", "Choose a different name or edit the existing product.", "error"); return; }
    saveProduct(product);
    setEditingId(null);
    setDraft({ ...blank });
  };

  return (
    <div className="container admin-page">
      <div className="admin-head">
        <div>
          <span className="eyebrow">NOVA Tech</span>
          <h1>Store admin</h1>
          <p>Manage your catalog and orders. Changes are saved in this browser (demo/local mode).</p>
        </div>
        <div className="admin-head-actions">
          <Link to="/shop" className="button button-ghost">View store <Icon name="arrowUpRight" size={16} /></Link>
          <button className="button button-outline" onClick={adminLogout}>Sign out</button>
        </div>
      </div>

      <div className="admin-stats">
        <div className="admin-stat"><span className="admin-stat-icon"><Icon name="package" size={20} /></span><div><small>Products</small><strong>{products.length}</strong></div></div>
        <div className="admin-stat"><span className="admin-stat-icon"><Icon name="cart" size={20} /></span><div><small>Orders</small><strong>{orders.length}</strong></div></div>
        <div className="admin-stat"><span className="admin-stat-icon"><Icon name="tag" size={20} /></span><div><small>Revenue</small><strong>{money(revenue)}</strong></div></div>
        <div className="admin-stat"><span className="admin-stat-icon"><Icon name="info" size={20} /></span><div><small>Needs attention</small><strong>{pending} pending · {lowStock} low stock</strong></div></div>
      </div>

      <div className="admin-tabs">
        {(["overview", "products", "orders"] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="admin-grid">
          <section className="admin-card">
            <div className="admin-card-head"><h2>Recent orders</h2><button className="text-link" onClick={() => setTab("orders")}>All orders <Icon name="arrowRight" size={14} /></button></div>
            {orders.length === 0 ? <p className="admin-empty">No orders yet. Place an order from the store to see it here.</p> : (
              <div className="admin-list">
                {orders.slice(0, 5).map((o) => (
                  <div key={o.id} className="admin-list-row">
                    <div><strong>{o.id}</strong><small>{o.customer.name} · {new Date(o.date).toLocaleDateString()}</small></div>
                    <span className={`status-pill status-${o.status.toLowerCase()}`}>{o.status}</span>
                    <b>{money(o.total)}</b>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="admin-card">
            <div className="admin-card-head"><h2>Low stock</h2><button className="text-link" onClick={() => setTab("products")}>Manage products <Icon name="arrowRight" size={14} /></button></div>
            <div className="admin-list">
              {products.filter((p) => p.stock <= 15).slice(0, 6).map((p) => (
                <div key={p.id} className="admin-list-row">
                  <div><strong>{p.name}</strong><small>{p.category}</small></div>
                  <span className={`stock-pill ${p.stock <= 5 ? "danger" : "warn"}`}>{p.stock} left</span>
                  <button className="text-link" onClick={() => startEdit(p)}>Edit</button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "products" && (
        <div className="admin-products">
          <section className="admin-card admin-form-card">
            <div className="admin-card-head"><h2>{editingId ? "Edit product" : "Add product"}</h2>{editingId && <button className="text-link" onClick={startNew}>+ New product</button>}</div>
            <form className="admin-form" onSubmit={submitProduct}>
              <label><span>Name</span><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="NOVA Blade 16" /></label>
              <label><span>Brand</span><input value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value })} placeholder="NOVA" /></label>
              <label><span>Category</span><select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
              <label><span>Subcategory</span><input value={draft.subcategory} onChange={(e) => setDraft({ ...draft, subcategory: e.target.value })} placeholder="Gaming Laptop" /></label>
              <label><span>Price (USD)</span><input type="number" min="1" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} placeholder="1499" /></label>
              <label><span>Old price (optional)</span><input type="number" min="1" value={draft.oldPrice} onChange={(e) => setDraft({ ...draft, oldPrice: e.target.value })} placeholder="1699" /></label>
              <label><span>Stock</span><input type="number" min="0" value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} placeholder="10" /></label>
              <label><span>Badge</span><select value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value as Draft["badge"] })}><option value="">None</option><option value="New">New</option><option value="Hot">Hot</option><option value="Deal">Deal</option><option value="Elite">Elite</option></select></label>
              <label className="full"><span>Image URL (optional)</span><input value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} placeholder="https://..." /></label>
              <label className="full"><span>Description</span><textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Short product description" /></label>
              <label className="full"><span>Highlights (comma separated)</span><input value={draft.highlights} onChange={(e) => setDraft({ ...draft, highlights: e.target.value })} placeholder="Fast, Quiet, Durable" /></label>
              <div className="admin-form-actions full">
                <button className="button button-primary" type="submit">{editingId ? "Save changes" : "Add product"} <Icon name="check" size={16} /></button>
                {editingId && <button type="button" className="button button-ghost" onClick={startNew}>Cancel</button>}
                <button type="button" className="button button-outline admin-danger-soft" onClick={() => { if (confirm("Reset catalog to default products? Custom products and stock changes will be lost.")) resetCatalog(); }}>Reset catalog</button>
              </div>
            </form>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Catalog ({visibleProducts.length})</h2>
              <div className="admin-search"><Icon name="search" size={16} /><input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter products..." /></div>
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
                <tbody>
                  {visibleProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="admin-product-cell">
                          <ProductImage product={p} className="admin-thumb" />
                          <div><strong>{p.name}</strong><small>{p.brand} · {p.subcategory}</small></div>
                        </div>
                      </td>
                      <td className="capitalize">{p.category}</td>
                      <td>{money(p.price)}</td>
                      <td><span className={`stock-pill ${p.stock <= 0 ? "danger" : p.stock <= 10 ? "warn" : "ok"}`}>{p.stock}</span></td>
                      <td className="admin-row-actions">
                        <button className="icon-button" onClick={() => startEdit(p)} aria-label={`Edit ${p.name}`}><Icon name="sliders" size={16} /></button>
                        <button className="icon-button admin-delete" onClick={() => { if (confirm(`Delete ${p.name}?`)) deleteProduct(p.id); }} aria-label={`Delete ${p.name}`}><Icon name="trash" size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === "orders" && (
        <section className="admin-card">
          <div className="admin-card-head"><h2>Orders ({orders.length})</h2><span className="admin-muted">Orders are created from checkout and stored locally.</span></div>
          {orders.length === 0 ? <p className="admin-empty">No orders yet. Complete a checkout to create one.</p> : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.id}</strong><div className="admin-muted">{new Date(o.date).toLocaleString()}</div></td>
                      <td><strong>{o.customer.name}</strong><div className="admin-muted">{o.customer.email}</div></td>
                      <td>{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</td>
                      <td>{money(o.total)}</td>
                      <td>
                        <select className={`status-select status-${o.status.toLowerCase()}`} value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}>
                          {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
