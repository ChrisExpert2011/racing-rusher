import { Link } from "@tanstack/react-router";
import type { Product } from "../data/products";
import { useShop } from "../store/ShopContext";
import { Icon } from "./Icon";
import { ProductImage } from "./ProductImage";

export const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export function Stars({ rating, count, compact = false }: { rating: number; count?: number; compact?: boolean }) {
  return (
    <span className="stars" aria-label={`Rated ${rating} out of 5${count ? ` from ${count} reviews` : ""}`}>
      <span className="stars-icons">
        {[0, 1, 2, 3, 4].map((i) => (
          <Icon key={i} name="star" size={compact ? 12 : 14} fill={i < Math.round(rating) ? "currentColor" : "none"} />
        ))}
      </span>
      {!compact && <span className="stars-value">{rating.toFixed(1)}</span>}
      {count !== undefined && <span className="stars-count">({count})</span>}
    </span>
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const saved = isWishlisted(product.id);
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  return (
    <article className="product-card" style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
      <div className="product-card-media">
        <Link to="/products/$productId" params={{ productId: product.id }} aria-label={`View ${product.name}`}>
          <ProductImage product={product} />
        </Link>
        <div className="product-card-badges">
          {product.badge && <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
          {discount > 0 && <span className="badge badge-sale">-{discount}%</span>}
        </div>
        <button
          className={`icon-button wishlist-button ${saved ? "is-active" : ""}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          title={saved ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Icon name="heart" size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        <button className="quick-add" onClick={() => addToCart(product.id)}>
          <Icon name="plus" size={16} /> Quick add
        </button>
      </div>
      <div className="product-card-body">
        <div className="product-card-meta">
          <span>{product.brand}</span>
          <span>{product.subcategory}</span>
        </div>
        <Link to="/products/$productId" params={{ productId: product.id }} className="product-card-title">
          {product.name}
        </Link>
        <Stars rating={product.rating} count={product.reviewCount} />
        <div className="product-card-price">
          <strong>{money(product.price)}</strong>
          {product.oldPrice && <s>{money(product.oldPrice)}</s>}
        </div>
        <div className="product-card-stock">
          {product.stock > 0 ? (
            <span className="in-stock"><i /> In stock</span>
          ) : (
            <span className="out-stock">Out of stock</span>
          )}
        </div>
      </div>
    </article>
  );
}
