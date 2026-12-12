import { useState } from 'react';
import './Contact.css';

const svgProps = {
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
};
const IconMail = () => (<svg {...svgProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
const IconPhone = () => (<svg {...svgProps}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>);

const FAQ = [
  { q: 'How long does shipping take?', a: 'Orders are packed within one business day. Delivery usually takes 2–5 business days across Algeria.' },
  { q: 'What is your return policy?', a: 'You can return unused gear in its original packaging within 14 days of delivery for a refund or exchange.' },
  { q: 'Do you offer a warranty?', a: 'Yes. Every product is covered by a warranty. If it fails, we repair or replace it.' },
  { q: 'Can I partner with GameLab?', a: 'Absolutely. Email us with details about your project and we will get back to you.' },
];

function Contact() {
  const [open, setOpen] = useState(-1);
  return (
    <main className="contact">
      <section className="contact__hero">
        <span className="contact__eyebrow">Contact us</span>
        <h1>We're here<br />to help.</h1>
        <p>Questions about an order, a product or a partnership? Reach us using the contact details below.</p>
      </section>

      <div className="container contact__wrap">
        <aside className="contact__side" aria-label="Contact details">
          <a className="contact__info" href="mailto:support@gamelab.demo">
            <span className="contact__icon"><IconMail /></span>
            <div><h3>Email</h3><p>Best for order and product questions.</p><strong>support@gamelab.demo</strong></div>
          </a>
          <a className="contact__info" href="tel:+213555012345">
            <span className="contact__icon"><IconPhone /></span>
            <div><h3>Phone</h3><p>Sunday–Thursday, 9:00–18:00.</p><strong>+213 555 012 345</strong></div>
          </a>
        </aside>
      </div>

      <section className="contact__faq" aria-labelledby="faq-title">
        <span className="contact__eyebrow">FAQ</span><h2 id="faq-title">Quick answers.</h2>
        <div className="faq">{FAQ.map((item, index) => <div key={item.q} className="faq__item">
          <button type="button" className="faq__q" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>
            <span>{item.q}</span><span className="faq__plus" aria-hidden="true">{open === index ? '−' : '+'}</span>
          </button>
          {open === index && <p className="faq__a">{item.a}</p>}
        </div>)}</div>
      </section>
    </main>
  );
}

export default Contact;
