import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { ProductCard } from "../components/ProductCard";
import { useShop } from "../store/ShopContext";

export function WishlistPage() {
  const { wishlist, addToCart, products } = useShop();
  const saved = products.filter((p) => wishlist.includes(p.id));
  const suggestions = products.filter((p) => !wishlist.includes(p.id)).slice(0, 4);

  return (
    <div className="container">
      <div className="page-title-row"><div><span className="eyebrow">Saved for later</span><h1>Your wishlist <span>({saved.length})</span></h1></div>{saved.length > 0 && <button className="text-link" onClick={() => saved.forEach((p) => addToCart(p.id))}><Icon name="cart" size={15} /> Add all to cart</button>}</div>
      {saved.length === 0 ? (
        <div className="empty-state page-empty"><span><Icon name="heart" size={32} /></span><h1>Nothing saved yet</h1><p>Tap the heart on any product to keep it here for later.</p><Link to="/shop" className="button button-primary">Explore products <Icon name="arrowRight" size={16} /></Link></div>
      ) : (
        <div className="product-grid">{saved.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
      )}
      <section className="section"><div className="section-head"><div><span className="eyebrow">Keep exploring</span><h2>You might like these too</h2></div></div><div className="product-grid">{suggestions.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div></section>
    </div>
  );
}
