import { Link } from 'react-router-dom';
import Button from '../components/Button';
import { formatPrice, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING, EXPRESS_SHIPPING } from '../utils/currency';
import './Info.css';

/* Store information for the footer's support and legal pages. */
const TOPICS = {
  shipping: {
    title: 'Shipping',
    intro: 'How and when your GameLab order reaches you.',
    sections: [
      { h: 'Delivery options', p: 'Standard delivery takes 3–6 business days. Express delivery (1–2 business days) is available to major cities and is chosen at checkout.' },
      { h: 'Shipping costs', p: `Orders over ${formatPrice(FREE_SHIPPING_THRESHOLD)} ship free. Below that, standard delivery costs ${formatPrice(STANDARD_SHIPPING)} and express delivery ${formatPrice(EXPRESS_SHIPPING)}. The cost is always shown before you pay.` },
      { h: 'Tracking', p: 'Once your order ships you will receive a tracking reference by email. Large items such as gaming PCs and monitors are delivered with extra protective packaging.' },
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    intro: 'Changed your mind or got the wrong item? We keep it simple.',
    sections: [
      { h: '30-day returns', p: 'You can return unused products in their original packaging within 30 days of delivery for a full refund.' },
      { h: 'Faulty items', p: 'If something arrives damaged or stops working, contact us and we will replace it or refund you, including return shipping.' },
      { h: 'How refunds work', p: 'Refunds go back to your original payment method within 5–7 business days after we receive the item.' },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    intro: 'Quick answers to the questions we hear most.',
    sections: [
      { h: 'Are the products genuine?', p: 'Yes. Every product comes from the brand or an authorised distributor and includes the manufacturer warranty.' },
      { h: 'Can I change or cancel my order?', p: 'Contact us as soon as possible. While an order is still Processing we can usually change or cancel it.' },
      { h: 'Which payment methods do you accept?', p: 'Cash on delivery is available at checkout.' },
      { h: 'How do I get help choosing gear?', p: 'Use the email or phone number on the Contact page and tell us about your setup and budget.' },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'How GameLab handles account, delivery and order information.',
    sections: [
      { h: 'Account and order information', p: 'When you create an account or place an order, GameLab stores the details needed to manage your account, delivery and order history.' },
      { h: 'Passwords and sessions', p: 'Passwords are stored as secure hashes. Sign-in uses an HTTP-only session cookie.' },
      { h: 'Your control', p: 'You can update your profile in your account. Contact GameLab for help with order or account information.' },
    ],
  },
  terms: {
    title: 'Terms of Use',
    intro: 'Terms for placing and managing GameLab orders.',
    sections: [
      { h: 'Orders', p: 'An order is submitted with the delivery and contact details provided at checkout. GameLab confirms delivery details by phone.' },
      { h: 'Payment', p: 'Cash on delivery is the payment method supported at checkout.' },
      { h: 'Product availability', p: 'Prices and available quantities are checked when an order is submitted.' },
    ],
  },
};

function Info({ topic }) {
  const t = TOPICS[topic];
  if (!t) return null;

  return (
    <main className="info">
      <header className="info__hero">
        <div className="info__wrap">
          <nav className="info__crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">/</span> <span>{t.title}</span>
          </nav>
          <h1 className="info__title">{t.title}</h1>
          <p className="info__intro">{t.intro}</p>
        </div>
      </header>

      <div className="info__wrap info__body">
        {t.sections.map((s) => (
          <section className="info__section" key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        <div className="info__cta">
          <p>Still need help?</p>
          <Button to="/contact" variant="primary">Contact us</Button>
        </div>
      </div>
    </main>
  );
}

export default Info;
