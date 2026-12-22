import { Link } from 'react-router-dom';
import * as productService from '../../services/productService';
import * as categoryService from '../../services/categoryService';
import * as settingsService from '../../services/settingsService';
import { PageLoading, ErrorState } from '../../components/DataState';
import ProductGrid from '../../components/ProductGrid';
import useAsync from '../../hooks/useAsync';
import { formatPrice } from '../../utils/currency';
import ProductImage from '../../components/ProductImage';
import { DealTimer, useDealCountdown } from '../../components/DealTimer';
import { useI18n } from '../../i18n/I18nContext';
import './Home.css';

function optimizedHeroUrl(url, width = 1440) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

function SectionTitle({ eyebrow, title, to = '/shop', link }) {
  const { t } = useI18n();
  return <div className="home-title">
    <div>{eyebrow && <p className="home-eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>
    {to && <Link to={to} className="home-title__link">{link ?? t('home.viewAll')} <span aria-hidden="true">→</span></Link>}
  </div>;
}

function HomeDealCard({ product }) {
  const { t } = useI18n();
  const countdown = useDealCountdown(product.dealEndsAt);
  if (countdown.expired) return null;
  return <Link to={`/product/${product.id}`} className="home-deal">
    <div className="home-deal__image">
      <ProductImage src={product.image} alt={product.name} category={product.category} />
      <DealTimer countdown={countdown} className="home-deal__timer" />
      <span className="home-deal__savings">{t('home.save', { pct: product.discount })}</span>
    </div>
    <div className="home-deal__info"><span>{product.brand}</span><strong>{product.name}</strong><div><b>{formatPrice(product.price)}</b>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div></div>
  </Link>;
}

function Home() {
  const { t, tCat } = useI18n();
  const productsQ = useAsync(() => productService.list(), []);
  const categoriesQ = useAsync(() => categoryService.list(), []);
  const storefrontQ = useAsync(() => settingsService.getPublicStorefront(), []);
  const queries = [productsQ, categoriesQ, storefrontQ];
  if (storefrontQ.loading) return <PageLoading label={t('home.loading')} />;
  const failed = queries.find((query) => query.error);
  if (failed) return <main className="home"><ErrorState error={failed.error} onRetry={() => queries.forEach((query) => query.reload())} /></main>;

  const products = productsQ.data ?? [];
  const storefront = storefrontQ.data ?? { name: 'GameLab', heroImage: '', dealProductIds: [] };
  const featured = [...productService.selectFeatured(products), ...productService.selectNew(products)]
    .filter((product, index, all) => all.findIndex((item) => item.id === product.id) === index).slice(0, 4);
  const selectedDeals = storefront.dealProductIds?.length
    ? products.filter((product) => storefront.dealProductIds.map(String).includes(String(product.id)))
    : [];
  const deals = selectedDeals.filter((product) => product.discount > 0).slice(0, 3);

  return <main className="home">
    <section className={`home-hero${storefront.heroImage ? ' home-hero--with-image' : ''}`}>
      {storefront.heroImage && <img className="home-hero__image" src={optimizedHeroUrl(storefront.heroImage, 960)} srcSet={[640, 960, 1440].map((width) => `${optimizedHeroUrl(storefront.heroImage, width)} ${width}w`).join(", ")} sizes="(max-width: 640px) 100vw, (max-width: 1280px) 100vw, 1280px" alt="" width="1440" height="600" loading="eager" fetchPriority="high" decoding="async" />}
      <div className="home-hero__copy">
        <p className="home-eyebrow">{t('home.heroEyebrow', { name: storefront.name || 'GameLab' })}</p>
        <h1>{t('home.heroTitle1')}<br /><span>{t('home.heroTitle2')}</span></h1>
        <p className="home-hero__text">{t('home.heroText')}</p>
        <div className="home-hero__actions"><Link className="home-button" to="/shop">{t('home.explore')}</Link><Link className="home-hero__secondary" to="/shop?sale=1">{t('home.shopDeals')} <span aria-hidden="true">→</span></Link></div>
      </div>
    </section>

    <section className="home-section home-categories" aria-label={t('home.shopByCategory')}>
      <SectionTitle title={t('home.shopByCategory')} to={null} />
      <div className="home-category-grid">{(categoriesQ.data ?? []).map((category) => <Link key={category.id} to={`/shop?category=${category.slug}`} className="home-category"><span>{tCat(category.slug, category.name)}</span><span className="home-category__arrow" aria-hidden="true">↗</span></Link>)}</div>
    </section>

    <section className="home-section" aria-label={t('home.popularAria')}><SectionTitle eyebrow={t('home.favorites')} title={t('home.popular')} /><ProductGrid products={featured} columns={4} /></section>

    {deals.length > 0 && <section className="home-section home-deals"><SectionTitle eyebrow={storefront.dealEyebrow || t('home.dealEyebrow')} title={storefront.dealTitle || t('home.dealTitle')} to="/shop?sale=1" link={t('home.seeDeals')} /><div className="home-deal-grid">{deals.map((product) => <HomeDealCard key={product.id} product={product} />)}</div></section>}

  </main>;
}

export default Home;
