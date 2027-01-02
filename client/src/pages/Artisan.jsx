import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/api';
import mockArtisans from '../mock/artisans.json';
import mockProducts from '../mock/products.json';
import ProductCard from '../components/features/products/ProductCard';
import { LumaSpin } from '../components/ui/luma-spin';
import InteractiveHoverButton from '../components/ui/interactive-hover-button';

function Artisan() {
  const { id } = useParams();
  const [customNote, setCustomNote] = useState(false);
  const [artisan, setArtisan] = useState(null);
  const [artisanProducts, setArtisanProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadArtisan = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/artisans/${id}`);
        setArtisan(data.artisan);
        setArtisanProducts(data.products || []);
      } catch {
        const fallback = mockArtisans.find((a) => a.id === id) || null;
        setArtisan(fallback);
        setArtisanProducts(
          fallback ? mockProducts.filter((p) => p.artisanId === fallback.id) : []
        );
      } finally {
        setLoading(false);
      }
    };
    loadArtisan();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 flex flex-col items-center justify-center gap-4 text-sm text-muted">
        <LumaSpin label="Loading artisan profile" />
        <span>Loading artisan profile...</span>
      </div>
    );
  }

  if (!artisan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Artisan not found
        </h1>
        <Link
          to="/shop"
          className="inline-block px-5 py-2.5 rounded-xl bg-terracotta text-white text-sm font-medium"
        >
          Browse Crafts
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <Link to="/" className="text-sm text-terracotta hover:underline">
        ← Back to Home
      </Link>

      {/* Artisan header card */}
      <div className="bg-white border border-sand rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start md:items-center">
        <img
          src={artisan.avatar}
          alt={artisan.displayName}
          className="w-28 h-28 rounded-full object-cover border-4 border-sand"
        />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-terracotta">
              {artisan.craft}
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-ink">
            {artisan.displayName}
          </h1>
          <p className="text-sm text-muted">
            {artisan.city}, {artisan.state} • {artisan.generations}th Generation
            Maker • Capacity: ~{artisan.dailyCapacity} pieces/day
          </p>
          <p className="text-sm text-ink leading-relaxed pt-1">{artisan.bio}</p>
          <p className="text-xs text-muted italic">{artisan.lineage}</p>
        </div>

        <InteractiveHoverButton to="/bulk" text="Request Custom / Bulk Order" />
      </div>

      {/* Artisan's crafts */}
      <div className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Crafts by {artisan.displayName}
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {artisanProducts.map((product) => (
            <ProductCard
              key={product._id || product.id}
              product={product}
              artisan={artisan}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Artisan;
