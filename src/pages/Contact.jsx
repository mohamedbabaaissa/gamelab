import { useState } from 'react';
import { useI18n } from '../i18n/I18nContext';
import './Contact.css';

const svgProps = {
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
};
const IconMail = () => (<svg {...svgProps}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>);
const IconPhone = () => (<svg {...svgProps}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>);

const FAQ_COUNT = 4;

function Contact() {
  const [open, setOpen] = useState(-1);
  const { t } = useI18n();
  const faq = Array.from({ length: FAQ_COUNT }, (_, i) => ({ id: i + 1, q: t(`contact.faq${i + 1}.q`), a: t(`contact.faq${i + 1}.a`) }));
  return (
    <main className="contact">
      <section className="contact__hero">
        <span className="contact__eyebrow">{t('contact.eyebrow')}</span>
        <h1>{t('contact.heroLine1')}<br />{t('contact.heroLine2')}</h1>
        <p>{t('contact.heroText')}</p>
      </section>

      <div className="container contact__wrap">
        <aside className="contact__side" aria-label={t('contact.detailsAria')}>
          <a className="contact__info" href="mailto:support@gamelab.demo">
            <span className="contact__icon"><IconMail /></span>
            <div><h3>{t('contact.email')}</h3><p>{t('contact.emailText')}</p><strong dir="ltr">support@gamelab.demo</strong></div>
          </a>
          <a className="contact__info" href="tel:+213555012345">
            <span className="contact__icon"><IconPhone /></span>
            <div><h3>{t('contact.phone')}</h3><p>{t('contact.phoneText')}</p><strong dir="ltr">+213 555 012 345</strong></div>
          </a>
        </aside>
      </div>

      <section className="contact__faq" aria-labelledby="faq-title">
        <span className="contact__eyebrow">{t('contact.faqEyebrow')}</span><h2 id="faq-title">{t('contact.faqTitle')}</h2>
        <div className="faq">{faq.map((item, index) => <div key={item.id} className="faq__item">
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
