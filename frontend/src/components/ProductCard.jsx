import { Heart, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import AddToCartButton from './AddToCartButton';
import { money } from '../utils/format';
import { mediaUrl } from '../utils/media';

export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-image">
        <img src={mediaUrl(product.image_url)} alt={product.name} />
        <span className="badge">Village Pick</span>
      </Link>
      <div className="product-body">
        <div className="rating"><Star size={15} fill="currentColor" /> {Number(product.rating).toFixed(1)}</div>
        <Link to={`/products/${product.slug}`} className="product-title">{product.name}</Link>
        <div className="price-row">
          <strong>{money(product.price)}</strong>
          {product.compare_at_price && <span>{money(product.compare_at_price)}</span>}
        </div>
        <div className="card-actions">
          <AddToCartButton product={product} label="Add" compact />
          <button className="icon-btn" aria-label="Save product"><Heart size={18} /></button>
        </div>
      </div>
    </article>
  );
}
