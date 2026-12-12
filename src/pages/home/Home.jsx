import { Link } from 'react-router-dom';
import * as productService from '../../services/productService';
import * as categoryService from '../../services/categoryService';
import * as reviewService from '../../services/reviewService';
import * as settingsService from '../../services/settingsService';
import { PageLoading, ErrorState } from '../../components/DataState';
import ProductGrid from '../../components/ProductGrid';
import ReviewCard from '../../components/ReviewCard';
import useAsync from '../../hooks/useAsync';
import { formatPrice } from '../../utils/currency';
import ProductImage from '../../components/ProductImage';
import Rating from '../../components/Rating';
import { DealTimer, useDealCountdown } from '../../components/DealTimer';
import './Home.css';

function SectionTitle({ eyebrow, title, to = '/shop', link = 'View all' }) {
  return <div className="home-title">
    <div>{eyebrow && <p className="home-eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>
    {to && <Link to={to} className="home-title__link">{link} <span aria-hidden="true">→</span></Link>}
  </div>;
}

function HomeDealCard({ product }) {
  const countdown = useDealCountdown(product.dealEndsAt);
  if (countdown.expired) return null;
  return <Link to={`/product/${product.id}`} className="home-deal">
    <div className="home-deal__image">
      <ProductImage src={product.image} alt={product.name} category={product.category} />
      <DealTimer countdown={countdown} className="home-deal__timer" />
      <span className="home-deal__savings">Save {product.discount}%</span>
    </div>
    <div className="home-deal__info"><span>{product.brand}</span><strong>{product.name}</strong><Rating value={product.rating} count={product.reviews} size="sm" /><div><b>{formatPrice(product.price)}</b>{product.oldPrice && <del>{formatPrice(product.oldPrice)}</del>}</div></div>
  </Link>;
}

function Home() {
  const productsQ = useAsync(() => productService.list(), []);
  const categoriesQ = useAsync(() => categoryService.list(), []);
  const reviewsQ = useAsync(() => reviewService.listTop(3), []);
  const storefrontQ = useAsync(() => settingsService.getPublicStorefront(), []);
  const queries = [productsQ, categoriesQ, reviewsQ, storefrontQ];
  if (queries.some((query) => query.loading)) return <PageLoading label="Loading the store…" />;
  const failed = queries.find((query) => query.error);
  if (failed) return <main className="home"><ErrorState error={failed.error} onRetry={() => queries.forEach((query) => query.reload())} /></main>;

  const products = productsQ.data;
  const storefront = storefrontQ.data;
  const featured = [...productService.selectFeatured(products), ...productService.selectNew(products)]
    .filter((product, index, all) => all.findIndex((item) => item.id === product.id) === index).slice(0, 4);
  const selectedDeals = storefront.dealProductIds?.length
    ? products.filter((product) => storefront.dealProductIds.map(String).includes(String(product.id)))
    : [];
  const deals = selectedDeals.filter((product) => product.discount > 0).slice(0, 3);

  return <main className="home">
    <section className="home-hero" style={{ backgroundImage: storefront.heroImage ? `linear-gradient(rgba(250,249,255,.84), rgba(250,249,255,.84)), url("${storefront.heroImage}")` : undefined }}>
      <div className="home-hero__copy">
        <p className="home-eyebrow">{storefront.name || 'GameLab'} · Gear for every player</p>
        <h1>Play your way.<br /><span>Gear up for more.</span></h1>
        <p className="home-hero__text">Find the controllers, headsets and accessories that make every session better.</p>
        <div className="home-hero__actions"><Link className="home-button" to="/shop">Explore the shop</Link><Link className="home-hero__secondary" to="/shop?sale=1">Shop current deals <span aria-hidden="true">→</span></Link></div>
      </div>
    </section>

    <section className="home-section home-categories" aria-label="Shop by category">
      <SectionTitle title="Shop by category" to={null} />
      <div className="home-category-grid">{categoriesQ.data.map((category) => <Link key={category.id} to={`/shop?category=${category.slug}`} className="home-category"><span>{category.name}</span><span className="home-category__arrow" aria-hidden="true">↗</span></Link>)}</div>
    </section>

    <section className="home-section" aria-label="Popular products"><SectionTitle eyebrow="Player favorites" title="Popular right now" /><ProductGrid products={featured} columns={4} /></section>

    {deals.length > 0 && <section className="home-section home-deals"><SectionTitle eyebrow={storefront.dealEyebrow || 'Good gear, better prices'} title={storefront.dealTitle || 'Deals worth a look'} to="/shop?sale=1" link="See all deals" /><div className="home-deal-grid">{deals.map((product) => <HomeDealCard key={product.id} product={product} />)}</div></section>}

    {reviewsQ.data.length > 0 && <section className="home-section home-reviews"><SectionTitle eyebrow="From the community" title="Made for good sessions" to={null} /><div className="home-review-grid">{reviewsQ.data.map((review) => <ReviewCard key={review.id} review={review} showProduct />)}</div></section>}
  </main>;
}

export default Home;
