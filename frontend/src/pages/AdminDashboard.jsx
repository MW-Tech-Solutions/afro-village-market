import {
  BarChart3,
  Boxes,
  CreditCard,
  FolderTree,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  PackageCheck,
  PackagePlus,
  Pencil,
  ReceiptText,
  RefreshCw,
  Settings,
  Tags,
  Trash2,
  Truck,
  UsersRound,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';
import { money } from '../utils/format';

const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const initialProduct = {
  category_id: '',
  subcategory_id: '',
  name: '',
  slug: '',
  sku: '',
  description: '',
  price: '',
  compare_at_price: '',
  stock: 1,
  imageFiles: [],
};

const initialPromo = {
  title: '',
  subtitle: '',
  cta_label: 'Shop Deals',
  cta_url: '/category/all',
  background_color: '#f57c00',
  text_color: '#ffffff',
  is_active: true,
  sort_order: 1,
  starts_at: '',
  ends_at: '',
};

const defaultSettings = {
  support_email: '',
  support_phone: '',
  whatsapp_number: '',
  business_address: '',
  business_hours: '',
};

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const [active, setActive] = useState('overview');
  const [stats, setStats] = useState({});
  const [orders, setOrders] = useState([]);
  const [shipmentOrders, setShipmentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [promos, setPromos] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [categoryForm, setCategoryForm] = useState({ name: '', slug: '', description: '', imageFile: null });
  const [editingCategory, setEditingCategory] = useState(null);
  const [subcategoryForm, setSubcategoryForm] = useState({ category_id: '', name: '', slug: '', description: '' });
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [productForm, setProductForm] = useState(initialProduct);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModal, setProductModal] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [userForm, setUserForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '12345678', address_line: '', city: '', state: '', country: 'Nigeria' });
  const [editingUser, setEditingUser] = useState(null);
  const [promoForm, setPromoForm] = useState(initialPromo);
  const [adminError, setAdminError] = useState('');

  const subcategories = useMemo(() => categories.flatMap((category) => category.subcategories || []), [categories]);
  const isShopManager = admin?.role === 'shop_manager';

  const load = () => {
    if (isShopManager) {
      api.get('/admin/shipments').then(({ data }) => setShipmentOrders(data.data.orders)).catch(() => {});
      return;
    }
    api.get('/admin/stats').then(({ data }) => setStats(data.data.stats)).catch(() => {});
    api.get('/admin/orders').then(({ data }) => setOrders(data.data.orders)).catch(() => {});
    api.get('/admin/shipments').then(({ data }) => setShipmentOrders(data.data.orders)).catch(() => {});
    api.get('/products?limit=48').then(({ data }) => setProducts(data.data.items)).catch(() => {});
    api.get('/categories').then(({ data }) => setCategories(data.data.categories)).catch(() => {});
    api.get('/admin/promos').then(({ data }) => setPromos(data.data.promos)).catch(() => {});
    api.get('/admin/users').then(({ data }) => setUsers(data.data.users)).catch(() => {});
    api.get('/admin/payments').then(({ data }) => setPayments(data.data.payments)).catch(() => {});
    api.get('/admin/settings').then(({ data }) => setSettings({ ...defaultSettings, ...data.data.settings })).catch(() => {});
  };

  useEffect(load, [isShopManager]);

  useEffect(() => {
    if (isShopManager) setActive('shipments');
  }, [isShopManager]);

  const allNavItems = [
    ['overview', 'Overview', LayoutDashboard],
    ['categories', 'Categories', Tags],
    ['subcategories', 'Subcategories', FolderTree],
    ['products', 'Products', Boxes],
    ['promos', 'Ads & Flash Sales', Megaphone],
    ['orders', 'Orders', ReceiptText],
    ['shipments', 'Shipments', Truck],
    ['payments', 'Payments', CreditCard],
    ['users', 'Users', UsersRound],
    ['settings', 'System Settings', Settings],
  ];
  const navItems = isShopManager ? [['shipments', 'Shipments', Truck]] : allNavItems;

  const cards = [
    ['Sales', money(stats.total_sales), BarChart3, 'green'],
    ['Products', stats.products || products.length || 0, Boxes, 'green'],
    ['Categories', stats.categories || categories.length || 0, Tags, 'orange'],
    ['Subcategories', stats.subcategories || subcategories.length || 0, FolderTree, 'brown'],
    ['Orders', stats.orders || 0, ReceiptText, 'orange'],
    ['Users', stats.users || 0, UsersRound, 'brown'],
    ['Payments', stats.payments || 0, CreditCard, 'green'],
  ];

  const uploadImages = async (files) => {
    const selected = Array.from(files || []);
    if (selected.length === 0) {
      return [];
    }

    const oversized = selected.find((file) => file.size > 5 * 1024 * 1024);
    if (oversized) {
      throw new Error(`${oversized.name} is larger than 5MB.`);
    }

    const payload = new FormData();
    selected.forEach((file) => payload.append('images[]', file));
    const { data } = await api.post('/admin/uploads/images', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data.data.urls;
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    setAdminError('');
    try {
    const uploaded = await uploadImages(categoryForm.imageFile ? [categoryForm.imageFile] : []);
    await api.post('/admin/categories', {
      name: categoryForm.name,
      slug: categoryForm.slug || slugify(categoryForm.name),
      description: categoryForm.description,
      image_url: uploaded[0] || null,
    });
    setCategoryForm({ name: '', slug: '', description: '', imageFile: null });
    load();
    } catch (err) {
      setAdminError(err.response?.data?.message || err.message || 'Category could not be saved.');
    }
  };

  const startEditCategory = (category) => {
    setEditingCategory({ id: category.id, name: category.name, slug: category.slug, description: category.description || '', image_url: category.image_url || null, imageFile: null });
  };

  const updateCategory = async (event) => {
    event.preventDefault();
    setAdminError('');
    try {
    const uploaded = await uploadImages(editingCategory.imageFile ? [editingCategory.imageFile] : []);
    await api.put(`/admin/categories/${editingCategory.id}`, {
      name: editingCategory.name,
      slug: editingCategory.slug || slugify(editingCategory.name),
      description: editingCategory.description,
      image_url: uploaded[0] || editingCategory.image_url,
    });
    setEditingCategory(null);
    load();
    } catch (err) {
      setAdminError(err.response?.data?.message || err.message || 'Category could not be updated.');
    }
  };

  const deleteCategory = async (id) => {
    await api.delete(`/admin/categories/${id}`);
    load();
  };

  const saveSubcategory = async (event) => {
    event.preventDefault();
    await api.post('/admin/subcategories', { ...subcategoryForm, slug: subcategoryForm.slug || slugify(subcategoryForm.name) });
    setSubcategoryForm({ category_id: '', name: '', slug: '', description: '' });
    load();
  };

  const startEditSubcategory = (subcategory) => {
    setEditingSubcategory({ id: subcategory.id, category_id: subcategory.category_id, name: subcategory.name, slug: subcategory.slug, description: subcategory.description || '' });
  };

  const updateSubcategory = async (event) => {
    event.preventDefault();
    await api.put(`/admin/subcategories/${editingSubcategory.id}`, {
      ...editingSubcategory,
      slug: editingSubcategory.slug || slugify(editingSubcategory.name),
    });
    setEditingSubcategory(null);
    load();
  };

  const deleteSubcategory = async (id) => {
    await api.delete(`/admin/subcategories/${id}`);
    load();
  };

  const createProduct = async (event) => {
    event.preventDefault();
    setAdminError('');
    try {
    const images = await uploadImages(productForm.imageFiles);
    const { imageFiles, ...payload } = productForm;
    await api.post('/admin/products', {
      ...payload,
      slug: productForm.slug || slugify(productForm.name),
      images: images.length ? images : ['/images/afromarket.jpeg'],
    });
    setProductForm(initialProduct);
    setProductModal(false);
    load();
    } catch (err) {
      setAdminError(err.response?.data?.message || err.message || 'Product could not be saved.');
    }
  };

  const startEditProduct = (product) => {
    setEditingProduct({
      id: product.id,
      category_id: product.category_id || '',
      subcategory_id: product.subcategory_id || '',
      name: product.name || '',
      slug: product.slug || '',
      sku: product.sku || '',
      description: product.description || '',
      price: product.price || '',
      compare_at_price: product.compare_at_price || '',
      stock: product.stock || 0,
      existingImages: product.image_url ? [product.image_url] : [],
      imageFiles: [],
    });
    setProductModal(true);
  };

  const updateProduct = async (event) => {
    event.preventDefault();
    setAdminError('');
    try {
    const uploaded = await uploadImages(editingProduct.imageFiles);
    const images = uploaded.length ? uploaded : editingProduct.existingImages;
    const { imageFiles, existingImages, ...payload } = editingProduct;
    await api.put(`/admin/products/${editingProduct.id}`, { ...payload, images });
    setEditingProduct(null);
    setProductModal(false);
    load();
    } catch (err) {
      setAdminError(err.response?.data?.message || err.message || 'Product could not be updated.');
    }
  };

  const deleteProduct = async (id) => {
    await api.delete(`/admin/products/${id}`);
    load();
  };

  const filteredProducts = products.filter((product) => {
    const target = `${product.name} ${product.category_name} ${product.subcategory_name || ''}`.toLowerCase();
    return target.includes(productSearch.toLowerCase());
  });

  const saveUser = async (event) => {
    event.preventDefault();
    if (editingUser) {
      await api.put(`/admin/users/${editingUser.id}`, userForm);
    } else {
      await api.post('/admin/users', userForm);
    }
    setEditingUser(null);
    setUserForm({ first_name: '', last_name: '', email: '', phone: '', password: '12345678', address_line: '', city: '', state: '', country: 'Nigeria' });
    load();
  };

  const startEditUser = (user) => {
    setEditingUser(user);
    setUserForm({ ...user, password: '', address_line: user.address_line || '', city: user.city || '', state: user.state || '', country: user.country || 'Nigeria' });
  };

  const deleteUser = async (id) => {
    await api.delete(`/admin/users/${id}`);
    load();
  };

  const savePromo = async (event) => {
    event.preventDefault();
    await api.post('/admin/promos', promoForm);
    setPromoForm(initialPromo);
    load();
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    await api.put('/admin/settings', settings);
    load();
  };

  const updateStatus = async (id, status) => {
    await api.put(`/admin/orders/${id}/status`, { status });
    load();
  };

  const updateShipmentBulk = async (orderId, payload) => {
    await api.put(`/admin/orders/${orderId}/shipments`, payload);
    load();
  };

  const updateShipmentItem = async (itemId, payload) => {
    await api.put(`/admin/order-items/${itemId}/shipment`, payload);
    load();
  };

  const togglePromo = async (promo) => {
    await api.put(`/admin/promos/${promo.id}`, { ...promo, is_active: !Boolean(Number(promo.is_active)) });
    load();
  };

  const leaveAdmin = () => {
    logout();
    window.location.href = '/';
  };

  if (!admin && !localStorage.getItem('afro_admin_token')) {
    return (
      <section className="admin-login-required">
        <div>
          <h1>Admin Access</h1>
          <p>Enter admin credentials to continue.</p>
          <AuthForm />
        </div>
      </section>
    );
  }

  return (
    <section className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/images/afromarket.jpeg" alt="AFRO VILLAGE MARKET" />
          <div><strong>AFRO MARKET</strong><span>Control Center</span></div>
        </div>
        <nav>
          {navItems.map(([key, label, Icon]) => (
            <button key={key} className={active === key ? 'active' : ''} onClick={() => setActive(key)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>{isShopManager ? 'Shop Manager Dashboard' : 'Admin Dashboard'}</span>
            <h1>{navItems.find(([key]) => key === active)?.[1]}</h1>
          </div>
          <div className="admin-top-actions">
            <button className="secondary" onClick={load}><RefreshCw size={17} /> Refresh</button>
            <button className="admin-logout" onClick={leaveAdmin}><LogOut size={18} /> Logout</button>
          </div>
        </header>
        {adminError && <p className="error">{adminError}</p>}

        {active === 'overview' && (
          <>
            <div className="admin-stat-grid">
              {cards.map(([label, value, Icon, tone]) => (
                <article className={`admin-stat-card ${tone}`} key={label}>
                  <div><span>{label}</span><strong>{value}</strong></div>
                  <Icon size={24} />
                </article>
              ))}
            </div>
            <div className="admin-content-grid">
              <Panel title="Recent Orders" icon={ReceiptText}>
                {orders.slice(0, 6).map((order) => <DataRow key={order.id} title={order.order_number} meta={order.status} value={money(order.total)} />)}
              </Panel>
              <Panel title="Recent Products" icon={Boxes}>
                {products.slice(0, 6).map((product) => <DataRow key={product.id} title={product.name} meta={`${product.stock} stock`} value={money(product.price)} />)}
              </Panel>
            </div>
          </>
        )}

        {active === 'categories' && (
          <AdminGrid>
            <Panel title="Add Category" icon={Tags}>
              <form className="admin-form" onSubmit={saveCategory}>
                <FormInput label="Name" value={categoryForm.name} onChange={(value) => setCategoryForm({ ...categoryForm, name: value, slug: slugify(value) })} />
                <FormInput label="Slug" value={categoryForm.slug} onChange={(value) => setCategoryForm({ ...categoryForm, slug: value })} />
                <FormInput label="Description" value={categoryForm.description} onChange={(value) => setCategoryForm({ ...categoryForm, description: value })} />
                <label>Category Image<input type="file" accept="image/*" onChange={(event) => setCategoryForm({ ...categoryForm, imageFile: event.target.files?.[0] || null })} /></label>
                <button className="primary full">Save Category</button>
              </form>
            </Panel>
            <Panel title="Categories" icon={Tags}>
              {editingCategory && (
                <form className="admin-form edit-box" onSubmit={updateCategory}>
                  <FormInput label="Name" value={editingCategory.name} onChange={(value) => setEditingCategory({ ...editingCategory, name: value, slug: slugify(value) })} />
                  <FormInput label="Slug" value={editingCategory.slug} onChange={(value) => setEditingCategory({ ...editingCategory, slug: value })} />
                  <FormInput label="Description" value={editingCategory.description} onChange={(value) => setEditingCategory({ ...editingCategory, description: value })} />
                  <label>Replace Image<input type="file" accept="image/*" onChange={(event) => setEditingCategory({ ...editingCategory, imageFile: event.target.files?.[0] || null })} /></label>
                  <button className="primary full">Save Category</button>
                  <button type="button" className="secondary" onClick={() => setEditingCategory(null)}>Cancel</button>
                </form>
              )}
              {categories.map((category) => (
                <div className="admin-list-row manage-row" key={category.id}>
                  <div><strong>{category.name}</strong><span>{category.product_count} products • {category.subcategories?.length || 0} subcategories</span></div>
                  <span>{category.slug}</span>
                  <button className="secondary" onClick={() => startEditCategory(category)}><Pencil size={15} /> Edit</button>
                  <button className="icon-btn" onClick={() => deleteCategory(category.id)} aria-label="Delete category"><Trash2 size={16} /></button>
                </div>
              ))}
            </Panel>
          </AdminGrid>
        )}

        {active === 'subcategories' && (
          <AdminGrid>
            <Panel title="Add Subcategory" icon={FolderTree}>
              <form className="admin-form" onSubmit={saveSubcategory}>
                <label>Category<select required value={subcategoryForm.category_id} onChange={(event) => setSubcategoryForm({ ...subcategoryForm, category_id: event.target.value })}><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                <FormInput label="Name" value={subcategoryForm.name} onChange={(value) => setSubcategoryForm({ ...subcategoryForm, name: value, slug: slugify(value) })} />
                <FormInput label="Slug" value={subcategoryForm.slug} onChange={(value) => setSubcategoryForm({ ...subcategoryForm, slug: value })} />
                <FormInput label="Description" value={subcategoryForm.description} onChange={(value) => setSubcategoryForm({ ...subcategoryForm, description: value })} />
                <button className="primary full">Save Subcategory</button>
              </form>
            </Panel>
            <Panel title="Subcategories" icon={FolderTree}>
              {editingSubcategory && (
                <form className="admin-form edit-box" onSubmit={updateSubcategory}>
                  <label>Category<select required value={editingSubcategory.category_id} onChange={(event) => setEditingSubcategory({ ...editingSubcategory, category_id: event.target.value })}><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                  <FormInput label="Name" value={editingSubcategory.name} onChange={(value) => setEditingSubcategory({ ...editingSubcategory, name: value, slug: slugify(value) })} />
                  <FormInput label="Slug" value={editingSubcategory.slug} onChange={(value) => setEditingSubcategory({ ...editingSubcategory, slug: value })} />
                  <FormInput label="Description" value={editingSubcategory.description} onChange={(value) => setEditingSubcategory({ ...editingSubcategory, description: value })} />
                  <button className="primary full">Save Subcategory</button>
                  <button type="button" className="secondary" onClick={() => setEditingSubcategory(null)}>Cancel</button>
                </form>
              )}
              {categories.map((category) => category.subcategories?.map((sub) => (
                <div className="admin-list-row manage-row" key={sub.id}>
                  <div><strong>{sub.name}</strong><span>{category.name}</span></div>
                  <span>{sub.slug}</span>
                  <button className="secondary" onClick={() => startEditSubcategory(sub)}><Pencil size={15} /> Edit</button>
                  <button className="icon-btn" onClick={() => deleteSubcategory(sub.id)} aria-label="Delete subcategory"><Trash2 size={16} /></button>
                </div>
              )))}
            </Panel>
          </AdminGrid>
        )}

        {active === 'products' && (
          <>
            <Panel title="Product Management" icon={Boxes}>
              <div className="admin-toolbar">
                <input value={productSearch} onChange={(event) => setProductSearch(event.target.value)} placeholder="Search by product, category, or subcategory" />
                <button className="primary" onClick={() => { setEditingProduct(null); setProductForm(initialProduct); setProductModal(true); }}><PackagePlus size={17} /> Add Product</button>
              </div>
              {filteredProducts.map((product) => (
                <div className="admin-list-row manage-row" key={product.id}>
                  <div><strong>{product.name}</strong><span>{product.category_name} • {product.subcategory_name || 'No subcategory'} • {product.stock} stock</span></div>
                  <p>{money(product.price)}</p>
                  <button className="secondary" onClick={() => startEditProduct(product)}><Pencil size={15} /> Edit</button>
                  <button className="icon-btn" onClick={() => deleteProduct(product.id)} aria-label="Delete product"><Trash2 size={16} /></button>
                </div>
              ))}
              {filteredProducts.length === 0 && <p className="muted">No products match your search.</p>}
            </Panel>
            <ProductModal
              open={productModal}
              editingProduct={editingProduct}
              productForm={productForm}
              setProductForm={setProductForm}
              setEditingProduct={setEditingProduct}
              categories={categories}
              subcategories={subcategories}
              onCreate={createProduct}
              onUpdate={updateProduct}
              onClose={() => { setProductModal(false); setEditingProduct(null); }}
            />
          </>
        )}

        {active === 'promos' && (
          <AdminGrid>
            <Panel title="Header Ads / Flash Sales" icon={Megaphone}>
              <form className="admin-form" onSubmit={savePromo}>
                <FormInput label="Title" value={promoForm.title} onChange={(value) => setPromoForm({ ...promoForm, title: value })} />
                <FormInput label="Subtitle" value={promoForm.subtitle} onChange={(value) => setPromoForm({ ...promoForm, subtitle: value })} />
                <FormInput label="CTA Label" value={promoForm.cta_label} onChange={(value) => setPromoForm({ ...promoForm, cta_label: value })} />
                <FormInput label="CTA URL" value={promoForm.cta_url} onChange={(value) => setPromoForm({ ...promoForm, cta_url: value })} />
                <button className="primary full">Publish Promo</button>
              </form>
            </Panel>
            <Panel title="Promotions" icon={Megaphone}>
              {promos.map((promo) => (
                <div className="admin-list-row" key={promo.id}>
                  <div><strong>{promo.title}</strong><span>{promo.subtitle}</span></div>
                  <button className="secondary" onClick={() => togglePromo(promo)}>{Number(promo.is_active) ? 'Disable' : 'Enable'}</button>
                  <button className="icon-btn" onClick={() => api.delete(`/admin/promos/${promo.id}`).then(load)}><Trash2 size={16} /></button>
                </div>
              ))}
            </Panel>
          </AdminGrid>
        )}

        {active === 'orders' && <Panel title="Orders" icon={ReceiptText}>{orders.map((order) => <div className="admin-list-row" key={order.id}><div><strong>{order.order_number}</strong><span>{order.shipping_name} • {money(order.total)}</span></div><select value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}>{['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => <option key={status}>{status}</option>)}</select></div>)}</Panel>}
        {active === 'shipments' && (
          <ShipmentManager
            orders={shipmentOrders}
            onBulkUpdate={updateShipmentBulk}
            onItemUpdate={updateShipmentItem}
          />
        )}
        {active === 'payments' && <Panel title="Payments" icon={CreditCard}>{payments.map((payment) => <DataRow key={payment.id} title={payment.reference} meta={payment.status} value={money(payment.amount)} />)}</Panel>}
        {active === 'users' && (
          <AdminGrid>
            <Panel title={editingUser ? 'Edit User' : 'Add User'} icon={UsersRound}>
              <form className="admin-form" onSubmit={saveUser}>
                <FormInput label="First Name" value={userForm.first_name} onChange={(value) => setUserForm({ ...userForm, first_name: value })} />
                <FormInput label="Last Name" value={userForm.last_name} onChange={(value) => setUserForm({ ...userForm, last_name: value })} />
                <FormInput label="Email" type="email" value={userForm.email} onChange={(value) => setUserForm({ ...userForm, email: value })} />
                <FormInput label="Phone" value={userForm.phone || ''} onChange={(value) => setUserForm({ ...userForm, phone: value })} />
                <FormInput label={editingUser ? 'New Password Optional' : 'Password'} value={userForm.password || ''} onChange={(value) => setUserForm({ ...userForm, password: value })} />
                <FormInput label="Address" value={userForm.address_line || ''} onChange={(value) => setUserForm({ ...userForm, address_line: value })} />
                <FormInput label="City" value={userForm.city || ''} onChange={(value) => setUserForm({ ...userForm, city: value })} />
                <FormInput label="State" value={userForm.state || ''} onChange={(value) => setUserForm({ ...userForm, state: value })} />
                <FormInput label="Country" value={userForm.country || 'Nigeria'} onChange={(value) => setUserForm({ ...userForm, country: value })} />
                <button className="primary full">{editingUser ? 'Save User' : 'Create User'}</button>
                {editingUser && <button type="button" className="secondary" onClick={() => { setEditingUser(null); setUserForm({ first_name: '', last_name: '', email: '', phone: '', password: '12345678', address_line: '', city: '', state: '', country: 'Nigeria' }); }}>Cancel</button>}
              </form>
            </Panel>
            <Panel title="User Management" icon={UsersRound}>
              {users.map((user) => (
                <div className="admin-list-row manage-row" key={user.id}>
                  <div><strong>{user.first_name} {user.last_name}</strong><span>{user.email} • {user.phone || 'No phone'}</span></div>
                  <button className="secondary" onClick={() => startEditUser(user)}><Pencil size={15} /> Edit</button>
                  <button className="icon-btn" onClick={() => deleteUser(user.id)} aria-label="Delete user"><Trash2 size={16} /></button>
                </div>
              ))}
            </Panel>
          </AdminGrid>
        )}

        {active === 'settings' && (
          <Panel title="System Settings" icon={Settings}>
            <form className="admin-form admin-form-two" onSubmit={saveSettings}>
              {Object.keys(defaultSettings).map((key) => <FormInput key={key} label={key.replaceAll('_', ' ')} value={settings[key] || ''} onChange={(value) => setSettings({ ...settings, [key]: value })} />)}
              <button className="primary full span-2">Save Settings</button>
            </form>
          </Panel>
        )}
      </div>
    </section>
  );
}

function Panel({ title, icon: Icon, children }) {
  return <section className="admin-panel"><h2><Icon size={19} /> {title}</h2><div className="admin-panel-body">{children}</div></section>;
}

function AdminGrid({ children, wide = false }) {
  return <div className={`admin-content-grid ${wide ? 'wide' : ''}`}>{children}</div>;
}

function FormInput({ label, value, onChange, type = 'text' }) {
  return <label>{label}<input type={type} required value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function DataRow({ title, meta, value }) {
  return <div className="admin-data-row"><div><strong>{title}</strong><span>{meta}</span></div><p>{value}</p></div>;
}

function ShipmentManager({ orders, onBulkUpdate, onItemUpdate }) {
  const [bulkForms, setBulkForms] = useState({});
  const [itemForms, setItemForms] = useState({});
  const shipmentStatuses = ['Payment confirmed', 'Processing', 'Ready for pickup', 'In transit', 'Out for delivery', 'Delivered', 'Delayed', 'Cancelled'];
  const orderStatuses = ['Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  const bulkValue = (order, key) => bulkForms[order.id]?.[key] ?? (
    key === 'shipment_status' ? order.items?.[0]?.shipment_status || 'Processing' :
    key === 'current_location' ? order.items?.[0]?.current_location || '' :
    key === 'order_status' ? order.status :
    ''
  );

  const itemValue = (item, key) => itemForms[item.id]?.[key] ?? (
    key === 'shipment_status' ? item.shipment_status || 'Processing' :
    key === 'current_location' ? item.current_location || '' :
    key === 'shipment_note' ? item.shipment_note || '' :
    ''
  );

  const setBulk = (orderId, key, value) => setBulkForms((forms) => ({ ...forms, [orderId]: { ...(forms[orderId] || {}), [key]: value } }));
  const setItem = (itemId, key, value) => setItemForms((forms) => ({ ...forms, [itemId]: { ...(forms[itemId] || {}), [key]: value } }));

  return (
    <Panel title="Shipment Control" icon={Truck}>
      {orders.length === 0 && <p className="muted">No paid shipments are ready yet.</p>}
      <div className="shipment-admin-list">
        {orders.map((order) => (
          <article className="shipment-admin-card" key={order.id}>
            <div className="shipment-admin-head">
              <div>
                <strong>{order.order_number}</strong>
                <span>{order.shipping_name} • {order.shipping_city}, {order.shipping_state} • {money(order.total)}</span>
              </div>
              <span className="shipment-status-pill">{order.status}</span>
            </div>

            <form className="shipment-bulk-form" onSubmit={(event) => {
              event.preventDefault();
              onBulkUpdate(order.id, {
                shipment_status: bulkValue(order, 'shipment_status'),
                current_location: bulkValue(order, 'current_location'),
                shipment_note: bulkValue(order, 'shipment_note'),
                order_status: bulkValue(order, 'order_status'),
              });
            }}>
              <label>Order Status<select value={bulkValue(order, 'order_status')} onChange={(event) => setBulk(order.id, 'order_status', event.target.value)}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label>Bulk Shipment Status<select value={bulkValue(order, 'shipment_status')} onChange={(event) => setBulk(order.id, 'shipment_status', event.target.value)}>{shipmentStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
              <label>Bulk Location<input value={bulkValue(order, 'current_location')} onChange={(event) => setBulk(order.id, 'current_location', event.target.value)} placeholder="Current location for all products" /></label>
              <label>Bulk Note<input value={bulkValue(order, 'shipment_note')} onChange={(event) => setBulk(order.id, 'shipment_note', event.target.value)} placeholder="Optional shipment note" /></label>
              <button className="primary"><Truck size={16} /> Update All Products</button>
            </form>

            <div className="shipment-item-admin-list">
              {order.items?.map((item) => (
                <form className="shipment-item-admin" key={item.id} onSubmit={(event) => {
                  event.preventDefault();
                  onItemUpdate(item.id, {
                    shipment_status: itemValue(item, 'shipment_status'),
                    current_location: itemValue(item, 'current_location'),
                    shipment_note: itemValue(item, 'shipment_note'),
                  });
                }}>
                  <div className="shipment-item-title">
                    <PackageCheck size={18} />
                    <div>
                      <strong>{item.product_name}</strong>
                      <span>{item.quantity} item(s) • {money(item.line_total)}</span>
                    </div>
                  </div>
                  <label>Status<select value={itemValue(item, 'shipment_status')} onChange={(event) => setItem(item.id, 'shipment_status', event.target.value)}>{shipmentStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
                  <label>Location<input value={itemValue(item, 'current_location')} onChange={(event) => setItem(item.id, 'current_location', event.target.value)} /></label>
                  <label>Note<input value={itemValue(item, 'shipment_note')} onChange={(event) => setItem(item.id, 'shipment_note', event.target.value)} /></label>
                  <button className="secondary"><MapPin size={15} /> Update Product</button>
                </form>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Panel>
  );
}

function ProductModal({ open, editingProduct, productForm, setProductForm, setEditingProduct, categories, subcategories, onCreate, onUpdate, onClose }) {
  const state = editingProduct || productForm;
  const setState = editingProduct ? setEditingProduct : setProductForm;
  const submit = editingProduct ? onUpdate : onCreate;

  if (!open) return null;

  return (
    <>
      <div className="modal-backdrop show" onClick={onClose} />
      <section className="admin-modal show">
        <div className="category-modal-head">
          <div>
            <span>{editingProduct ? 'Edit Inventory' : 'New Inventory'}</span>
            <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>×</button>
        </div>
        <form className="admin-form admin-form-two admin-modal-body" onSubmit={submit}>
          <label>Category<select required value={state.category_id} onChange={(event) => setState({ ...state, category_id: event.target.value, subcategory_id: '' })}><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label>Subcategory<select value={state.subcategory_id} onChange={(event) => setState({ ...state, subcategory_id: event.target.value })}><option value="">Select subcategory</option>{subcategories.filter((sub) => String(sub.category_id) === String(state.category_id)).map((sub) => <option key={sub.id} value={sub.id}>{sub.name}</option>)}</select></label>
          <FormInput label="Name" value={state.name} onChange={(value) => setState({ ...state, name: value, slug: slugify(value) })} />
          <FormInput label="Slug" value={state.slug} onChange={(value) => setState({ ...state, slug: value })} />
          <FormInput label="SKU" value={state.sku} onChange={(value) => setState({ ...state, sku: value })} />
          <FormInput label="Price" type="number" value={state.price} onChange={(value) => setState({ ...state, price: value })} />
          <FormInput label="Compare Price" type="number" value={state.compare_at_price} onChange={(value) => setState({ ...state, compare_at_price: value })} />
          <FormInput label="Stock" type="number" value={state.stock} onChange={(value) => setState({ ...state, stock: value })} />
          <label className="span-2">Description<textarea required value={state.description} onChange={(event) => setState({ ...state, description: event.target.value })} /></label>
          <label className="span-2">{editingProduct ? 'Replace Product Images' : 'Product Images'}<input type="file" accept="image/*" multiple required={!editingProduct} onChange={(event) => setState({ ...state, imageFiles: event.target.files })} /></label>
          {editingProduct?.existingImages?.length > 0 && <p className="muted span-2">Current image will remain unless new files are selected.</p>}
          <button className="primary full"><ImagePlus size={17} /> {editingProduct ? 'Save Product' : 'Create Product'}</button>
          <button type="button" className="secondary" onClick={onClose}>Cancel</button>
        </form>
      </section>
    </>
  );
}
