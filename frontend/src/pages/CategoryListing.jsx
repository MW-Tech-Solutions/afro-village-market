import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import ProductCard from '../components/ProductCard';

export default function CategoryListing() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({});
  const [filters, setFilters] = useState({ min_price: '', max_price: '', rating: '' });

  useEffect(() => {
    const params = new URLSearchParams({ ...filters, limit: 12 });
    if (slug !== 'all') params.set('category', slug);
    if (searchParams.get('q')) params.set('q', searchParams.get('q'));
    api.get(`/products?${params}`).then(({ data }) => {
      setProducts(data.data.items);
      setMeta(data.data.meta);
    });
  }, [slug, searchParams, filters]);

  return (
    <section className="container page-grid">
      <aside className="filters">
        <h2><SlidersHorizontal size={19} /> Filters</h2>
        <label>Min price<input value={filters.min_price} onChange={(e) => setFilters({ ...filters, min_price: e.target.value })} /></label>
        <label>Max price<input value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} /></label>
        <label>Rating<select value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}><option value="">Any</option><option value="4">4+</option><option value="4.5">4.5+</option></select></label>
      </aside>
      <div>
        <div className="section-head compact">
          <h1>{slug === 'all' ? 'Search Results' : slug.replace('-', ' ')}</h1>
          <p>{meta.total || 0} products found</p>
        </div>
        <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </div>
    </section>
  );
}
