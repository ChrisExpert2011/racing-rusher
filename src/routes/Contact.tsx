import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";
import { useShop } from "../store/ShopContext";

const faqs = [
  { q: "How fast is delivery?", a: "Orders over $99 ship free with our standard express service, typically arriving in 2–4 business days. Priority overnight is available at checkout." },
  { q: "Can you help me choose a build?", a: "Absolutely. Send us your budget and what you want to do with it, and a technician will put together a tailored parts list within one business day." },
  { q: "What's the returns policy?", a: "You have 30 days from delivery to return most items in their original condition. We'll arrange collection and refund you once it's inspected." },
  { q: "Do you offer a warranty?", a: "Every product includes a three-year parts-and-labour warranty as standard. Some manufacturers offer longer cover, which we'll highlight on the product page." },
];

export function ContactPage() {
  const { notify } = useShop();
  const [form, setForm] = useState({ name: "", email: "", topic: "Product advice", message: "" });
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 10) {
      notify("Check your message", "Add your name, a valid email and at least 10 characters.", "error");
      return;
    }
    try {
      const inquiries = JSON.parse(localStorage.getItem("nova-inquiries") ?? "[]") as typeof form[];
      localStorage.setItem("nova-inquiries", JSON.stringify([{ ...form, date: new Date().toISOString() }, ...inquiries]));
    } catch {
      localStorage.setItem("nova-inquiries", JSON.stringify([form]));
    }
    setSent(true);
    notify("Message sent", "A technician will get back to you within one business day.", "success");
    setForm({ name: "", email: "", topic: "Product advice", message: "" });
  };

  return (
    <div className="container contact-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="chevronRight" size={13} /><span>Contact</span></nav>
      <div className="page-title-row"><div><span className="eyebrow">We're here to help</span><h1>Talk to a real person</h1><p>Questions about a product, a build or an order? We usually reply within a few hours.</p></div></div>

      <div className="contact-layout">
        <div className="contact-cards">
          <article><span><Icon name="mail" size={22} /></span><h3>Email us</h3><p>We answer seven days a week.</p><a href="mailto:hello@novatech.example">hello@novatech.example</a></article>
          <article><span><Icon name="phone" size={22} /></span><h3>Call us</h3><p>Mon–Sun, 9am–9pm CT.</p><a href="tel:+18005550199">+1 (800) 555-0199</a></article>
          <article><span><Icon name="mapPin" size={22} /></span><h3>Visit us</h3><p>Our showroom & workshop.</p><p>210 Innovation Ave, Austin TX</p></article>
        </div>

        <form className="contact-form" onSubmit={submit}>
          {sent && <div className="form-success"><Icon name="checkCircle" size={18} /> Your message is on its way. We'll be in touch soon.</div>}
          <h2>Send us a message</h2>
          <div className="form-grid">
            <label>Your name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Morgan" /></label>
            <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            <label className="full">What can we help with?<select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}><option>Product advice</option><option>Build consultation</option><option>Order support</option><option>Returns & warranty</option><option>Something else</option></select></label>
            <label className="full">Message<textarea rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us a bit about what you need..." /></label>
          </div>
          <button type="submit" className="button button-primary">Send message <Icon name="arrowRight" size={16} /></button>
        </form>
      </div>

      <section className="section faq-section">
        <div className="section-head"><div><span className="eyebrow">Quick answers</span><h2>Frequently asked questions</h2></div></div>
        <div className="faq-list">
          {faqs.map((f, i) => (
            <div key={f.q} className={`faq-item ${openFaq === i ? "open" : ""}`}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}><strong>{f.q}</strong><Icon name={openFaq === i ? "minus" : "plus"} size={18} /></button>
              {openFaq === i && <p>{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
