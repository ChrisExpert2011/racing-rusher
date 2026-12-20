import { useEffect, useState } from "react";
import { placeholder } from "../lib/images";
import type { Product } from "../data/products";

export function ProductImage({
  product,
  src,
  alt,
  className = "",
  eager = false,
}: {
  product: Pick<Product, "name" | "category" | "color"> & { images?: string[] };
  src?: string;
  alt?: string;
  className?: string;
  eager?: boolean;
}) {
  const fallback = placeholder(product);
  const target = src ?? product.images?.[0] ?? fallback;
  const [current, setCurrent] = useState(target);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCurrent(target);
    setLoaded(false);
  }, [target]);

  return (
    <span className={`product-image ${loaded ? "is-loaded" : ""} ${className}`}>
      <img
        src={current}
        alt={alt ?? product.name}
        loading={eager ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (current !== fallback) setCurrent(fallback);
          else setLoaded(true);
        }}
      />
    </span>
  );
}
