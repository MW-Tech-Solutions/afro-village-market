import { useEffect, useState } from 'react';
import api from '../api/client';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.data.categories));
    api.get('/products?limit=8').then(({ data }) => setProducts(data.data.items));
  }, []);

  return (
    <>
      <section className="container section product-showcase" id="featured">
        <div className="section-head">
          <h1>Featured Products</h1>
          <p>Fresh picks from trusted market sellers.</p>
        </div>
        <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Shop By Village Aisle</h2>
          <p>Curated categories for quick browsing.</p>
        </div>
        <div className="category-grid">{categories.map((category) => <CategoryCard key={category.id} category={category} />)}</div>
      </section>
    </>
  );
}
