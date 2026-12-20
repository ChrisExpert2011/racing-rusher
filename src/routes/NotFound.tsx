import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";

export function NotFoundPage() {
  return (
    <div className="container empty-state page-empty not-found">
      <span><Icon name="cpu" size={36} /></span>
      <strong className="error-code">404</strong>
      <h1>This page took a wrong turn</h1>
      <p>The link may be broken, or the page has moved. Let's get you back on track.</p>
      <div className="not-found-actions"><Link to="/" className="button button-primary">Back to home <Icon name="arrowRight" size={16} /></Link><Link to="/shop" className="button button-ghost">Browse products</Link></div>
    </div>
  );
}
