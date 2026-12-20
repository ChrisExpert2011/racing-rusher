import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { categories } from "../data/products";
import { useShop } from "../store/ShopContext";
import { Icon } from "./Icon";

export function Footer() {
  const { notify } = useShop();
  const [email, setEmail] = useState("");

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      notify("Invalid email", "Please enter a valid email address.", "error");
      return;
    }
    notify("You're subscribed!", "Watch your inbox for the latest drops and deals.", "success");
    setEmail("");
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-cta">
            <span className="eyebrow"><Icon name="mail" size={14} /> Stay in the loop</span>
            <h2>Get first access to drops & deals</h2>
            <p>Join 40,000+ builders. No spam, just the good stuff — and 10% off your first order.</p>
          </div>
          <form className="newsletter" onSubmit={subscribe}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" />
            <button type="submit">Subscribe <Icon name="arrowRight" size={16} /></button>
          </form>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <span className="brand-mark"><Icon name="zap" size={20} fill="currentColor" /></span>
              <span className="brand-text">NOVA<span>TECH</span></span>
            </Link>
            <p>We help builders, gamers and creators find the right gear — backed by real expertise and support that actually answers.</p>
            <div className="socials">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" size={18} /></a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube"><Icon name="youtube" size={18} /></a>
              <a href="mailto:hello@novatech.example" aria-label="Email"><Icon name="mail" size={18} /></a>
            </div>
          </div>

          <div className="footer-col">
            <h3>Shop</h3>
            {categories.map((c) => (
              <Link key={c.slug} to="/shop/$categorySlug" params={{ categorySlug: c.slug }}>{c.name}</Link>
            ))}
          </div>

          <div className="footer-col">
            <h3>Company</h3>
            <Link to="/about">About us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/about">How we work</Link>
            <Link to="/admin">Admin</Link>
          </div>

          <div className="footer-col">
            <h3>Support</h3>
            <Link to="/contact">Shipping & delivery</Link>
            <Link to="/contact">Returns & refunds</Link>
            <Link to="/contact">Warranty</Link>
            <Link to="/contact">Help centre</Link>
          </div>

          <div className="footer-col footer-contact">
            <h3>Talk to us</h3>
            <a href="mailto:hello@novatech.example"><Icon name="mail" size={16} /> hello@novatech.example</a>
            <a href="tel:+18005550199"><Icon name="phone" size={16} /> +1 (800) 555-0199</a>
            <span><Icon name="mapPin" size={16} /> 210 Innovation Ave, Austin TX</span>
            <span><Icon name="clock" size={16} /> Mon–Sun, 9am–9pm CT</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} NOVA Tech. Built for builders.</span>
          <div>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
            <a href="#accessibility">Accessibility</a>
          </div>
          <span className="footer-payments"><Icon name="lock" size={14} /> Secure payments</span>
        </div>
      </div>
    </footer>
  );
}
