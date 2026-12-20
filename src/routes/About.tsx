import { Link } from "@tanstack/react-router";
import { Icon } from "../components/Icon";

const values = [
  { icon: "cpu" as const, title: "Expertly curated", text: "Every product is tested and selected by people who actually use this gear every day." },
  { icon: "shield" as const, title: "Backed for years", text: "A three-year warranty comes standard. No fine print, no awkward conversations." },
  { icon: "headset" as const, title: "Human support", text: "Real technicians, seven days a week. We answer questions before and after you buy." },
  { icon: "refresh" as const, title: "Easy returns", text: "Changed your mind? Thirty days and a simple process. That's the whole policy." },
];

export function AboutPage() {
  return (
    <div className="container about-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><Icon name="chevronRight" size={13} /><span>About</span></nav>

      <section className="about-hero">
        <div><span className="eyebrow">Our story</span><h1>We're builders,<br /><span>not just sellers.</span></h1></div>
        <p>NOVA Tech started in a cramped apartment with a soldering iron, a stack of parts and one question: why is buying computer hardware so unnecessarily complicated?</p>
      </section>

      <section className="about-story">
        <div className="about-story-art"><div className="story-grid" /><Icon name="zap" size={64} fill="currentColor" /><span className="story-year">EST. 2016</span></div>
        <div>
          <h2>Ten years of helping people build better.</h2>
          <p>What began as a weekend hobby turned into a small team of technicians, gamers and creatives who genuinely love this stuff. Today we serve over 24,000 customers, but the approach hasn't changed: honest advice, carefully chosen products and support from people who know what they're talking about.</p>
          <p>We don't pad our catalogue with junk. If we wouldn't put it in our own rig, it doesn't make it onto the shelves. That's a promise, not a marketing line.</p>
          <div className="about-stats"><div><strong>24k+</strong><span>Customers</span></div><div><strong>12</strong><span>Expert staff</span></div><div><strong>4.9</strong><span>Avg. rating</span></div><div><strong>10</strong><span>Years building</span></div></div>
        </div>
      </section>

      <section className="section"><div className="section-head"><div><span className="eyebrow">What we stand for</span><h2>Why people choose NOVA</h2></div></div><div className="value-grid">{values.map((v) => <article key={v.title}><span><Icon name={v.icon} size={24} /></span><h3>{v.title}</h3><p>{v.text}</p></article>)}</div></section>

      <section className="about-cta">
        <div><h2>Ready to build something great?</h2><p>Tell us what you're working on. We'll help you get there.</p></div>
        <div className="about-cta-actions"><Link to="/shop" className="button button-light">Shop all gear <Icon name="arrowRight" size={16} /></Link><Link to="/contact" className="button button-outline-light">Talk to an expert</Link></div>
      </section>
    </div>
  );
}
