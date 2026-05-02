import { Link } from 'react-router-dom';
import { mediaUrl } from '../utils/media';

export default function CategoryCard({ category }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-card">
      <img src={mediaUrl(category.image_url)} alt={category.name} />
      <div>
        <h3>{category.name}</h3>
        <p>{category.product_count} products</p>
      </div>
    </Link>
  );
}
