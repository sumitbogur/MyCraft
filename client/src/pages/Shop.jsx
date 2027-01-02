import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../api/api';
import { useAuthLang } from '../context/AuthLangContext';
import mockProducts from '../mock/products.json';
import mockArtisans from '../mock/artisans.json';
import ProductCard from '../components/features/products/ProductCard';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';
import { LumaSpin } from '../components/ui/luma-spin';

function Shop() {
  const { t } = useAuthLang();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOccasion = searchParams.get('occasion') || 'All';

  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [occasionFilter, setOccasionFilter] = useState(initialOccasion);
  const [maxPrice, setMaxPrice] = useState(3000);

  const [products, setProducts] = useState(mockProducts);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  const artisanMap = useMemo(
    () => Object.fromEntries(mockArtisans.map((a) => [a.id, a])),
    []
  );

  // Fetch filtered products from backend API
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          search: search || undefined,
          state: stateFilter !== 'All' ? stateFilter : undefined,
          category: categoryFilter !== 'All' ? categoryFilter : undefined,
          occasion: occasionFilter !== 'All' ? occasionFilter : undefined,
          maxPrice,
        };
        const { data } = await api.get('/products', { params });
        setProducts(data);
        setUsingMock(false);
      } catch {
        // Fallback to local mock filtering if MongoDB is not connected yet
        const localFiltered = mockProducts.filter((p) => {
          const matchesSearch =
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.craft.toLowerCase().includes(search.toLowerCase());
          const matchesState = stateFilter === 'All' || p.state === stateFilter;
          const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
          const matchesOcc = occasionFilter === 'All' || p.occasion === occasionFilter;
          const matchesPrice = p.price.total <= maxPrice;
          return (
            matchesSearch &&
            matchesState &&
            matchesCat &&
            matchesOcc &&
            matchesPrice
          );
        });
        setProducts(localFiltered);
        setUsingMock(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, stateFilter, categoryFilter, occasionFilter, maxPrice]);

  // Silent 60s live price refresh (paused when browser tab is hidden)
  useEffect(() => {
    const refreshPrices = async () => {
      if (document.hidden) return;
      try {
        const params = {
          search: search || undefined,
          state: stateFilter !== 'All' ? stateFilter : undefined,
          category: categoryFilter !== 'All' ? categoryFilter : undefined,
          occasion: occasionFilter !== 'All' ? occasionFilter : undefined,
          maxPrice,
        };
        const { data } = await api.get('/products', { params });
        if (!Array.isArray(data)) return;
        const priceMap = new Map(data.map((p) => [p._id || p.id, p.price]));
        setProducts((prev) =>
          prev.map((item) => {
            const latestPrice = priceMap.get(item._id || item.id);
            if (!latestPrice || latestPrice.total === item.price?.total) return item;
            return { ...item, price: latestPrice };
          })
        );
      } catch {
        // Ignore background refresh errors silently
      }
    };

    const timer = setInterval(refreshPrices, 60000);
    return () => clearInterval(timer);
  }, [search, stateFilter, categoryFilter, occasionFilter, maxPrice]);

  const states = ['All', 'Rajasthan', 'Bihar', 'Karnataka', 'Gujarat'];
  const categories = ['All', 'Home Decor', 'Wall Art', 'Toys & Gifts', 'Textiles', 'Dining & Kitchen'];
  const occasions = ['All', 'Housewarming', 'Wedding', 'Festive', 'Corporate Gift'];

  const resetFilters = () => {
    setSearch('');
    setStateFilter('All');
    setCategoryFilter('All');
    setOccasionFilter('All');
    setMaxPrice(3000);
    setSearchParams({});
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src="/images/bg-shop-warli.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-[0.22] z-0"
      />
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {t.shopTitle}
          </h1>
          <p className="text-sm text-muted mt-1">
            {t.shopSub}
          </p>
        </div>
        <span
          className={`text-xs font-medium px-3 py-1 rounded-full border ${
            usingMock
              ? 'bg-sand/60 border-sand text-muted'
              : 'bg-forest/10 border-forest/20 text-forest'
          }`}
        >
          {usingMock ? 'Mock Preview (Connect Atlas for live DB)' : 'Live from MongoDB Atlas'}
        </span>
      </div>

      {/* Minimalistic Filters Bar */}
      <div className="bg-white/95 border border-sand rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-nowrap items-center gap-2.5">
        <div className="relative sm:col-span-2 lg:flex-1 lg:min-w-[200px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream/70 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-terracotta"
          />
        </div>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          aria-label="Filter by state"
          className="w-full lg:w-auto px-3 py-2 rounded-xl bg-cream/70 text-xs font-medium text-ink focus:outline-none focus:ring-1 focus:ring-terracotta"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All States' : s}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="w-full lg:w-auto px-3 py-2 rounded-xl bg-cream/70 text-xs font-medium text-ink focus:outline-none focus:ring-1 focus:ring-terracotta"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>

        <select
          value={occasionFilter}
          onChange={(e) => setOccasionFilter(e.target.value)}
          aria-label="Filter by occasion"
          className="w-full lg:w-auto px-3 py-2 rounded-xl bg-cream/70 text-xs font-medium text-ink focus:outline-none focus:ring-1 focus:ring-terracotta"
        >
          {occasions.map((o) => (
            <option key={o} value={o}>
              {o === 'All' ? 'All Occasions' : o}
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 px-1 sm:px-2 text-xs text-muted whitespace-nowrap w-full lg:w-auto">
          <span className="shrink-0">
            ₹{maxPrice}
          </span>
          <input
            type="range"
            min="500"
            max="3000"
            step="100"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="flex-1 min-w-[80px] lg:w-20 lg:flex-none accent-terracotta cursor-pointer"
          />
        </label>

        {(search || stateFilter !== 'All' || categoryFilter !== 'All' || occasionFilter !== 'All' || maxPrice < 3000) && (
          <InteractiveHoverButton
            type="button"
            size="sm"
            onClick={resetFilters}
            text="Reset"
            className="justify-self-start lg:justify-self-auto shrink-0"
          />
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-4 text-sm text-muted">
          <LumaSpin label="Loading crafts" />
          <span>Loading crafts...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-sand rounded-2xl p-10 text-center space-y-3">
          <p className="font-serif text-lg text-ink">{t.noCrafts}</p>
          <InteractiveHoverButton
            type="button"
            size="sm"
            onClick={resetFilters}
            text={t.showAllCrafts}
          />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product._id || product.id}
              product={product}
              artisan={artisanMap[product.artisanId]}
            />
          ))}
        </div>
      )}
      </div>
    </div>
  );
}

export default Shop;
