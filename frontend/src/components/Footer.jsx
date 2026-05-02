import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>AFRO VILLAGE MARKET</h3>
          <p>Premium African marketplace for fashion, foodstuff, beauty, home goods, and everyday essentials.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/category/fashion">Fashion</Link>
          <Link to="/category/foodstuff">Foodstuff</Link>
          <Link to="/track">Track Order</Link>
        </div>
        <div>
          <h4>Support</h4>
          <span>hello@afrovillage.test</span>
          <span>+234 800 000 0000</span>
        </div>
      </div>
    </footer>
  );
}
