import { useState } from 'react';
import { ArrowRight, X, ChevronDown } from 'lucide-react';
export const evProducts = [
  { title: 'AC Chargers', image: 'ac.webp' },
  { title: 'DC Chargers', image: 'dc.webp' },
  { title: 'Portable Chargers', image: 'portable.webp' },
  { title: 'Cables & Adapters', image: 'accessories.webp' },
];
const productDetails = [
  { intro: 'AC charging equipment for residential and destination charging.', items: [['Wall-mounted AC chargers','Fixed charging for home garages, workplaces and other destinations.'],['Floor-standing AC chargers','Pedestal-mounted options for locations without a suitable wall.'],['Configuration options','Power, connector, cable, mounting and smart charging features to be confirmed by model.']] },
  { intro: 'DC charging equipment for commercial and higher-throughput applications.', items: [['Integrated DC chargers','Power conversion and charging interfaces in one cabinet.'],['Split DC charging systems','Separate power cabinets and charging terminals for multi-bay projects.'],['Configuration options','Output power, voltage range, connector current and power allocation to be confirmed by model.']] },
  { intro: 'Portable AC charging equipment for use with suitable electrical outlets.', items: [['Portable EV chargers','Inline control and protection unit with vehicle connector and supply plug.'],['Configuration options','Supply plug, voltage, current rating and vehicle connector to be confirmed for the destination market.']] },
  { intro: 'Charging connection accessories for compatible vehicles and equipment.', items: [['Charging cables and connectors','AC and DC connection options, subject to model compatibility.'],['Adapters','Compatibility, electrical ratings and local requirements must be verified before selection.']] }
];
const chargingApplications = [
 ['portable','Portable EV charging in a private driveway'],
 ['underground','Wall-mounted EV charger in an underground garage'],
 ['villa','EV charging at a private residence'],
 ['commercial','Commercial parking EV charging'],
 ['fleet','Electric delivery fleet depot charging'],
 ['solar','Public charging under a solar panel canopy']
];
const evFaq = [
 ['What is the difference between AC and DC charging?','AC charging supplies alternating current to the vehicle’s onboard charger, which converts it to DC for the battery. DC charging converts power externally and supplies controlled DC to the vehicle battery system.'],
 ['How do I choose the right charging power?','Consider vehicle charging capability, available electrical supply, parking duration, daily energy demand and the number of vehicles charging at the same time. Higher rated power does not guarantee faster charging for every vehicle.'],
 ['Which charging connector is suitable for my market?','Connector selection depends on vehicle compatibility, destination market requirements and AC or DC charging type. Share the vehicle models and intended market so that the configuration can be checked.'],
 ['Can I use a portable charger with a household socket?','Only when the charger, socket and electrical circuit are suitable for the intended current and continuous use. Follow manufacturer instructions and local electrical requirements; consult a qualified electrician where necessary.'],
 ['What is the difference between wall-mounted and floor-standing chargers?','These describe mounting arrangements, not necessarily charging power or AC versus DC. Choose based on available space, installation conditions, cable access and vehicle parking layout.'],
 ['Can charging stations be integrated with solar panels and battery storage?','Yes, appropriately engineered systems can combine EV charging, solar generation, storage and grid power. Feasibility depends on site conditions, energy demand, available power and system design.'],
 ['What is dynamic load balancing?','It adjusts charging power in response to available electrical capacity or other loads. Availability and implementation depend on the charger and supporting control equipment.'],
 ['When is liquid cooling needed?','Liquid cooling may be used in high-current DC charging connectors and cables to manage heat. The required cooling method depends on current rating, operating conditions and equipment design.'],
 ['Are customization and market-specific certifications available?','Please share your target market, model and customization requirements. Available configurations and supporting certification documents must be confirmed for the selected product.'],
 ['What information is required for a quotation?','Please provide destination country, application, preferred product type, quantity, connector, electrical supply and desired power, if known. Project inquiries may also require site and charging demand information.']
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
        {evProducts.map((p,i) => <article key={p.title}><img src={'/ev/'+p.image} alt={p.title} width="1000" height="750" loading="lazy" /><details className="ev-product-details"><summary><h3>{p.title}</h3><ChevronDown size={18}/></summary><div className="ev-product-body"><p>{productDetails[i].intro}</p>{productDetails[i].items.map(([title,description])=><div key={title}><h4>{title}</h4><p>{description}</p></div>)}<button type="button" className="ev-product-inquiry" onClick={onInquiry}>Discuss your requirements <ArrowRight size={15}/></button></div></details></article>)}
      </div>
    </section>
    <section className="ev-applications" aria-labelledby="ev-applications-title">
      <h2 id="ev-applications-title">Charging Applications</h2>
      <div className="ev-applications-grid">{chargingApplications.map(([file,alt])=><img key={file} src={'/ev/application-'+file+'.webp'} alt={alt+' — illustrative visualization'} width="1200" height="900" loading="lazy"/>)}</div>
      <p className="ev-illustration-note">Illustrative charging scenarios.</p>
    </section>
    <section className="ev-faq" aria-labelledby="ev-faq-title">
      <h2 id="ev-faq-title">Frequently Asked Questions</h2>
      <div className="ev-faq-list">{evFaq.map(([q,a])=><details key={q}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>)}</div>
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
