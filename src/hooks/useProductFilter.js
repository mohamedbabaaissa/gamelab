/**
 * useProductFilter
 *
 * Shared filter + sort logic used by both Shop and Category pages.
 * Takes the full product list as input, returns filtered/sorted results
 * and all the state handlers needed to wire up a FilterSidebar.
 */
import { useState, useMemo } from 'react';

export const SORT_OPTIONS = [
  { value: 'popular',    label: 'Popularity' },
  { value: 'newest',     label: 'Newest' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
];

export const PRICE_RANGES = [
  { value: 'all',        label: 'All prices',            min: 0,      max: Infinity },
  { value: 'under-7k',   label: 'Under 7,000 DZD',       min: 0,      max: 7000 },
  { value: '7k-14k',     label: '7,000 – 14,000 DZD',    min: 7000,   max: 14000 },
  { value: '14k-27k',    label: '14,000 – 27,000 DZD',   min: 14000,  max: 27000 },
  { value: '27k-68k',    label: '27,000 – 68,000 DZD',   min: 27000,  max: 68000 },
  { value: 'over-68k',   label: 'Over 68,000 DZD',       min: 68000,  max: Infinity },
];

export const RATING_OPTIONS = [
  { value: 0,   label: 'All ratings' },
  { value: 4.5, label: '4.5★ & up' },
  { value: 4,   label: '4.0★ & up' },
  { value: 3,   label: '3.0★ & up' },
];

function useProductFilter(sourceProducts = []) {
  const [search,        setSearch]       = useState('');
  const [sort,          setSort]         = useState('popular');
  const [selectedCats,  setSelectedCats] = useState([]);   // array of slugs
  const [selectedBrands,setSelectedBrands] = useState([]); // array of brand names
  const [priceRange,    setPriceRange]   = useState('all');
  const [minRating,     setMinRating]    = useState(0);
  const [inStockOnly,   setInStockOnly]  = useState(false);
  const [onSaleOnly,    setOnSaleOnly]   = useState(false);

  // Derive available brands from the source product list
  const availableBrands = useMemo(() => {
    const set = new Set(sourceProducts.map(p => p.brand));
    return [...set].sort();
  }, [sourceProducts]);

  // Derive available categories from the source product list
  const availableCategories = useMemo(() => {
    const map = new Map();
    sourceProducts.forEach(p => {
      if (!map.has(p.category)) map.set(p.category, p.categoryLabel);
    });
    return [...map.entries()].map(([slug, label]) => ({ slug, label }));
  }, [sourceProducts]);

  const filtered = useMemo(() => {
    const priceOpt = PRICE_RANGES.find(r => r.value === priceRange) ?? PRICE_RANGES[0];
    const q = search.trim().toLowerCase();

    let list = sourceProducts.filter(p => {
      if (q && !(
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.tags ?? []).some(t => t.includes(q))
      )) return false;

      if (selectedCats.length   && !selectedCats.includes(p.category))  return false;
      if (selectedBrands.length && !selectedBrands.includes(p.brand))   return false;
      if (p.price < priceOpt.min || p.price > priceOpt.max)             return false;
      if (p.rating < minRating)                                           return false;
      if (inStockOnly && p.stock === 0)                                   return false;
      if (onSaleOnly  && !p.discount)                                     return false;
      return true;
    });

    switch (sort) {
      case 'newest':     list = [...list].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
      case 'price-asc':  list = [...list].sort((a, b) => a.price - b.price);   break;
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price);   break;
      case 'rating':     list = [...list].sort((a, b) => b.rating - a.rating); break;
      case 'popular':
      default:           list = [...list].sort((a, b) => b.reviews - a.reviews); break;
    }

    return list;
  }, [sourceProducts, search, sort, selectedCats, selectedBrands, priceRange, minRating, inStockOnly, onSaleOnly]);

  const activeFilterCount =
    selectedCats.length +
    selectedBrands.length +
    (priceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (onSaleOnly  ? 1 : 0);

  const clearAll = () => {
    setSearch('');
    setSelectedCats([]);
    setSelectedBrands([]);
    setPriceRange('all');
    setMinRating(0);
    setInStockOnly(false);
    setOnSaleOnly(false);
  };

  const toggleCat = (slug) =>
    setSelectedCats(prev =>
      prev.includes(slug) ? prev.filter(c => c !== slug) : [...prev, slug]
    );

  const toggleBrand = (brand) =>
    setSelectedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );

  return {
    // state
    search, setSearch,
    sort, setSort,
    selectedCats, toggleCat, setSelectedCats,
    selectedBrands, toggleBrand, setSelectedBrands,
    priceRange, setPriceRange,
    minRating, setMinRating,
    inStockOnly, setInStockOnly,
    onSaleOnly, setOnSaleOnly,
    // derived
    filtered,
    availableBrands,
    availableCategories,
    activeFilterCount,
    clearAll,
  };
}

export default useProductFilter;
