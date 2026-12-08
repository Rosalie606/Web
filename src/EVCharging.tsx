import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
export const evProducts = [
  { title: 'AC Chargers', image: 'ac.webp' },
  { title: 'DC Chargers', image: 'dc.webp' },
  { title: 'Portable Chargers', image: 'portable.webp' },
  { title: 'Cables & Adapters', image: 'accessories.webp' },
];
export function EVCharging({ onInquiry }: { onInquiry: () => void }) {
  return <>
    <section className="ev-hero">
      <p className="section-kicker"><a href="/">HOME</a> / EV CHARGING</p>
      <h1>The Right Charging Products for Your Needs.</h1>
      <p className="ev-subtitle">Your trusted partner for EV charging products from China.</p>
      <img src="/ev/hero.webp" alt="EV charging product range" width="1600" height="900" />
    </section>
    <section className="ev-products" aria-labelledby="ev-products-title">
      <h2 id="ev-products-title">Our Products</h2>
      <div className="ev-grid">
        {evProducts.map(p => <article key={p.title}><img src={'/ev/'+p.image} alt={p.title} width="1000" height="750" loading="lazy" /><h3>{p.title}</h3></article>)}
      </div>
    </section>
    <section className="ev-inquiry">
      <h2>Tell Us What You Need.</h2>
      <p>Whether you are sourcing charging products for your market or looking for equipment for a specific project, we are here to help.</p>
      <button className="contact-button" type="button" onClick={onInquiry}>Send Your Inquiry <ArrowRight size={16}/></button>
    </section>
  </>;
}
export function EVFloating() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return <aside className="ev-floating" aria-label="Featured EV charging products">
    <a href="/ev-charging/" aria-label="Explore EV charging products"><img src="/ev/floating.webp" alt="EV Charging — Explore Products" width="820" height="460" /></a>
    <button type="button" onClick={()=>setVisible(false)} aria-label="Close EV charging promotion"><X size={16}/></button>
  </aside>;
}
