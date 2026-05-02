import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import AddToCartButton from '../components/AddToCartButton';
import { money } from '../utils/format';
import { mediaUrl } from '../utils/media';

export default function ProductDetails() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    api.get(`/products/${slug}`).then(({ data }) => setProduct(data.data.product));
  }, [slug]);

  if (!product) return <section className="container section">Loading product...</section>;

  return (
    <section className="container detail-grid">
      <div className="detail-media">
        <img src={mediaUrl(product.images?.[0]?.image_url)} alt={product.name} />
      </div>
      <div className="detail-info">
        <span className="pill">{product.category_name}</span>
        <h1>{product.name}</h1>
        <div className="rating big"><Star size={18} fill="currentColor" /> {product.rating}</div>
        <p>{product.description}</p>
        <div className="price-large">{money(product.price)} {product.compare_at_price && <span>{money(product.compare_at_price)}</span>}</div>
        <p className="muted">Stock available: {product.stock}</p>
        <AddToCartButton product={product} />
      </div>
    </section>
  );
}
