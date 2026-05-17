import React, { useEffect, useState } from 'react';
import { fetchProducts, fetchTrendingProducts, fetchMLRecommendations, fetchMLSearch, fetchUserOrders } from '../api';
import {
  ShoppingCart, Award, Shield, Truck, Search, Heart,
  TrendingUp, Star, Monitor, Coffee, Home as HomeIcon, Mouse,
  Sparkles, Zap, Brain
} from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';

/* ─────────────────────────────────────────────
   PRODUCT CARD
───────────────────────────────────────────── */
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80';

/* ─────────────────────────────────────────────
   SMART CATEGORY UTILS
───────────────────────────────────────────── */
export const predefinedCategories = [
  { id: 'tv-audio', title: 'Tv, Audio & Cameras', keywords: ['tv', 'television', 'audio', 'camera', 'speaker', 'headphone', 'earphone', 'airpods', 'bass', 'sound'] },
  { id: 'laptops', title: 'Laptops & Computers', keywords: ['laptop', 'macbook', 'mouse', 'keyboard', 'desktop', 'monitor', 'router', 'drive', 'usb'] },
  { id: 'mobiles', title: 'Mobiles & Smartwatches', keywords: ['mobile', 'phone', 'iphone', 'samsung galaxy', 'smartwatch', 'watch', 'charger', 'cover', 'adapter', 'cable'] },
  { id: 'home', title: 'Home & Kitchen', keywords: ['home', 'kitchen', 'appliance', 'iron', 'vacuum', 'water', 'table', 'decor', 'bottle'] },
  { id: 'stationery', title: 'Office, Stationery & Bags', keywords: ['pen', 'pencil', 'office', 'bag', 'backpack', 'book', 'paper', 'stationery', 'desk'] },
  { id: 'gaming', title: 'Gaming & Accessories', keywords: ['game', 'gaming', 'ps4', 'ps5', 'xbox', 'nintendo', 'gamepad', 'joystick'] },
];

export const getSmartCategory = (product) => {
  const nameLower = (product.name || '').toLowerCase();
  for (const cat of predefinedCategories) {
    if (cat.keywords.some(kw => nameLower.includes(kw))) {
      return cat.title;
    }
  }
  return 'Other Accessories';
};

const ProductCard = ({ product, onAddToCart, onToggleWishlist, badge }) => (
  <Link 
    to={`/product/${product._id}`}
    state={product}
    className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col"
  >
    <div className="relative aspect-square p-6 overflow-hidden bg-white border-b border-gray-50 flex items-center justify-center">
      <img
        src={product.image || FALLBACK_IMG}
        alt={product.name}
        onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMG; }}
        className="h-full w-full object-contain group-hover:scale-110 transition duration-500"
      />
      <div className="absolute top-3 right-3 bg-emerald-50 border border-emerald-100 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-600 shadow-sm uppercase tracking-wider">
        In Stock
      </div>
    </div>
    <div className="p-5 flex flex-col flex-grow">
      <h3 className="text-sm font-bold mb-1 text-gray-800 line-clamp-2" title={product.name}>{product.name}</h3>
      <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider mb-2">{getSmartCategory(product)}</p>
      <p className="text-gray-500 text-xs mb-4 line-clamp-2 leading-relaxed">
        {product.description?.startsWith('Category: ') ? '' : product.description}
      </p>
      <div className="flex justify-between items-end mt-auto pt-4 relative z-10">
        <span className="text-2xl font-black text-slate-800">₹{product.price}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            className="bg-gray-100 text-gray-600 p-2.5 rounded-xl hover:bg-rose-50 hover:text-rose-500 transition-all active:scale-95"
            title="Add to Wishlist"
          >
            <Heart size={18} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToCart(product);
            }}
            className="bg-slate-900 text-white p-2.5 rounded-xl flex items-center justify-center hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/20 transition-all active:scale-95"
            title="Add to Cart"
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  </Link>
);

/* ─────────────────────────────────────────────
   SECTION HEADER
───────────────────────────────────────────── */
const SectionHeader = ({ icon: Icon, title, subtitle, color = 'indigo' }) => (
  <div className="flex items-start gap-3 mb-8">
    <div className={`bg-${color}-100 p-2 rounded-xl text-${color}-600 mt-0.5`}>
      <Icon size={22} />
    </div>
    <div>
      <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   AI RECOMMENDATION BANNER (logged-in users)
───────────────────────────────────────────── */
const AIRecommendBanner = ({ loading, items, onAddToCart, onToggleWishlist }) => {
  if (loading) {
    return (
      <section className="relative rounded-3xl overflow-hidden mb-4"
        style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #7c3aed 0%, transparent 60%), radial-gradient(circle at 80% 20%, #2563eb 0%, transparent 50%)' }} />
        <div className="relative z-10 p-8 md:p-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-purple-500/30 p-2 rounded-xl">
              <Brain size={22} className="text-purple-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Recommended For You</h2>
              <p className="text-sm text-purple-300 mt-0.5">AI is personalizing your feed…</p>
            </div>
          </div>
          <div className="flex gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-[240px] shrink-0 bg-white/5 rounded-2xl h-[340px] animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <section
      className="relative rounded-3xl overflow-hidden mb-4"
      style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}
    >
      {/* Ambient glow blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7c3aed, transparent 70%)' }} />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #2563eb, transparent 70%)' }} />
        <div className="absolute top-1/2 left-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #ec4899, transparent 70%)' }} />
      </div>

      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="relative z-10 p-8 md:p-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-purple-900/40">
              <Brain size={22} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold text-white">Recommended For You</h2>
                <span className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={10} />AI Powered
                </span>
              </div>
              <p className="text-sm text-purple-300 mt-0.5">Personalized based on your purchase history</p>
            </div>
          </div>
          {/* Pulse indicator */}
          <div className="hidden md:flex items-center gap-2 text-purple-400 text-xs font-medium">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500" />
            </span>
            Live personalization
          </div>
        </div>

        {/* Horizontal scroll cards */}
        <div className="flex overflow-x-auto gap-5 pb-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {items.map((p, i) => (
            <div
              key={p._id || p.product_id || i}
              className="w-[230px] sm:w-[250px] shrink-0 relative group"
            >
              {/* Glowing AI badge */}
              <div className="absolute -top-3 -left-2 z-20 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                <Zap size={9} />AI PICK
              </div>

              {/* Card wrapper with glow */}
              <div className="relative rounded-2xl p-[1.5px] transition-all duration-300 group-hover:shadow-[0_0_25px_rgba(124,58,237,0.5)]"
                style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.6), rgba(37,99,235,0.4))' }}>
                <div className="rounded-2xl overflow-hidden bg-white">
                  <ProductCard
                    product={{ ...p, _id: p._id || p.product_id }}
                    onAddToCart={onAddToCart}
                    onToggleWishlist={onToggleWishlist}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─────────────────────────────────────────────
   MAIN HOME COMPONENT
───────────────────────────────────────────── */
const Home = () => {
  const [products, setProducts] = useState([]);
  const [trending, setTrending] = useState([]);
  const [mlRecommended, setMlRecommended] = useState([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [loadingML, setLoadingML] = useState(false);
  const [recommendedForSearch, setRecommendedForSearch] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [semanticSearchResults, setSemanticSearchResults] = useState([]);
  // Always read live from localStorage so re-logins are detected without page refresh
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('token'));
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  // Keep isLoggedIn in sync: listen for login/logout events and tab focus
  useEffect(() => {
    const syncLogin = () => setIsLoggedIn(!!localStorage.getItem('token'));
    window.addEventListener('focus', syncLogin);
    window.addEventListener('storage', syncLogin);     // fires when another tab changes localStorage
    window.addEventListener('authChange', syncLogin);  // fired by Login.js after setting token
    return () => {
      window.removeEventListener('focus', syncLogin);
      window.removeEventListener('storage', syncLogin);
      window.removeEventListener('authChange', syncLogin);
    };
  }, []);

  const categoriesWithProducts = React.useMemo(() => {
    // Since all DB products have the exact same category, we use smart keyword matching on names.
    const categoryMap = new Map();
    predefinedCategories.forEach(cat => categoryMap.set(cat.title, []));
    categoryMap.set('Other Accessories', []);

    products.forEach(p => {
      const catTitle = getSmartCategory(p);
      categoryMap.get(catTitle).push(p);
    });

    const result = [];
    for (const [catName, items] of categoryMap.entries()) {
      const topItems = items
        .sort((a, b) => (b.purchaseCount || 0) - (a.purchaseCount || 0))
        .slice(0, 15);
      if (topItems.length > 0) {
        result.push({ category: catName, items: topItems });
      }
    }
    
    // Sort so categories with most matching items show first, but keep "Other" at the bottom
    result.sort((a, b) => {
      if (a.category === 'Other Accessories') return 1;
      if (b.category === 'Other Accessories') return -1;
      return b.items.length - a.items.length;
    });
    
    return result;
  }, [products]);

  const categoryIcons = [Monitor, Coffee, HomeIcon, Mouse, Award, Zap, Star, Shield];
  const categoryColors = ['blue', 'orange', 'teal', 'purple', 'amber', 'rose', 'fuchsia', 'emerald'];

  // ---- Load initial data ----
  useEffect(() => {
    const loadAll = async () => {
      try {
        const [allRes, trendRes] = await Promise.all([
          fetchProducts(),
          fetchTrendingProducts(),
        ]);
        setProducts(allRes.data || []);
        setTrending(trendRes.data || []);

        // Personalized ML recommendations only for logged-in users
        if (isLoggedIn) {
          await loadMLRecommendations();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPage(false);
      }
    };
    loadAll();
  }, [isLoggedIn]);

  // ---- Fetch ML recommendations (called on login-load AND after every purchase) ----
  const loadMLRecommendations = async () => {
    setLoadingML(true);
    try {
      const userOrdersRes = await fetchUserOrders();
      const orders = userOrdersRes.data || [];

      // Build product text from each order item.
      // Priority 1: Denormalized fields stored directly on the order (name/category/description).
      //             These are set at purchase time and survive product deletions/re-imports.
      // Priority 2: Populated product object (p.product) — works for very old orders
      //             that were placed before the denormalized fields were added.
      const texts = orders
        .flatMap(o => o.products || [])
        .map(p => {
          // Priority 1 — denormalized snapshot in the order item itself
          const name = p.name || (typeof p.product === 'object' ? p.product?.name : null);
          const cat  = p.category || (typeof p.product === 'object' ? p.product?.category : null);
          const desc = p.description || (typeof p.product === 'object' ? p.product?.description : null);
          return [name, cat, desc].filter(Boolean).join(' ').trim();
        })
        .filter(t => t.length > 0)
        .slice(0, 8);

      console.log('[ML] Order history texts:', texts);

      if (texts.length > 0) {
        const mlRes = await fetchMLRecommendations(texts);
        const recs = mlRes.data.recommendations || [];
        console.log('[ML] Recommendations received:', recs.length);
        setMlRecommended(recs.slice(0, 12));
      } else {
        console.log('[ML] No product history found — section hidden');
        setMlRecommended([]);
      }
    } catch (e) {
      console.log('[ML] Recommendation fetch failed:', e.message);
      setMlRecommended([]);
    } finally {
      setLoadingML(false);
    }
  };

  // ---- Search-based ML recommendations ----
  useEffect(() => {
    if (!searchQuery) {
      setSemanticSearchResults([]);
      setRecommendedForSearch([]);
      return;
    }
    
    setLoadingSearch(true);
    fetchMLSearch(searchQuery)
      .then(res => {
         setSemanticSearchResults(res.data.results || []);
         // We can clear recommendedForSearch since Semantic Search natively finds the best matches
         setRecommendedForSearch([]);
      })
      .catch(err => {
         console.error("Semantic search failed:", err);
         setSemanticSearchResults([]);
      })
      .finally(() => {
         setLoadingSearch(false);
      });
  }, [searchQuery]);

  // ---- Cart handlers ----
  const handleAddToCart = async (product) => {
    if (!localStorage.getItem('token')) {
      alert('Please login to add to cart');
      return;
    }
    try {
      // Need to import addToCart from api.js! We'll do it later in the file if imported, or just import it at top.
      const api = require('../api');
      await api.addToCart({ 
        product: product._id, 
        quantity: 1,
        name: product.name,
        category: product.category,
        description: product.description,
        price: product.price,
        image: product.image
      });
      alert('the item is added to cart');
    } catch (err) {
      alert('Failed to add to cart: ' + err.message);
    }
  };

  const handleToggleWishlist = async (product) => {
    if (!localStorage.getItem('token')) {
      alert('Please login to adjust wishlist');
      return;
    }
    try {
      const api = require('../api');
      await api.toggleWishlist(product._id);
      alert('Wishlist updated!');
    } catch (err) {
      alert('Failed to updated wishlist: ' + err.message);
    }
  };

  // ---- Derived data ----
  const filteredProducts = products.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    );
  });



  // Show AI banner when: logged in AND (loading ML OR has recs)
  const showAISection = isLoggedIn && (loadingML || mlRecommended.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans selection:bg-teal-200">

      {/* ── Hero ── */}
      <div
        className="relative text-white overflow-hidden mb-12"
        style={{ backgroundColor: '#0d1b2a', minHeight: '100vh' }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/homepage_img.jpg')`,
            opacity: 0.95,
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to right, #0d1b2a 40%, rgba(13,27,42,0.75) 65%, rgba(13,27,42,0.25) 100%)' }}
        />
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 lg:px-20 flex flex-col justify-between pt-32 pb-12" style={{ minHeight: '100vh' }}>
          <div className="flex-1 flex flex-col justify-center">
            <p className="text-xs font-bold tracking-widest uppercase text-indigo-400 mb-5">New Collection</p>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-2xl leading-tight text-white">
              Discover <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">Extraordinary</span> Products
            </h1>
            <p className="text-base md:text-lg text-blue-200/75 mb-10 max-w-xl leading-relaxed">
              Experience the future of shopping. Curated items, securely delivered to your door with unparalleled speed.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="flex items-center gap-2 bg-white text-gray-900 px-7 py-3 rounded-lg font-semibold hover:bg-gray-100 transition shadow-md">
                Shop Now <span className="text-base">→</span>
              </button>
              <button className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-sm text-white px-7 py-3 rounded-lg font-semibold transition">
                Explore Deals
              </button>
            </div>
          </div>

          {/* ── Features Row (now inside Hero bottom) ── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl transition hover:bg-white/15 group">
              <div className="bg-indigo-500/20 p-3 rounded-xl text-indigo-300 group-hover:scale-110 transition-transform"><Truck size={24} /></div>
              <div>
                <h4 className="font-bold text-lg text-white">Fast Delivery</h4>
                <p className="text-sm text-indigo-200/60 font-medium">Free shipping on orders over ₹50</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl transition hover:bg-white/15 group">
              <div className="bg-emerald-500/20 p-3 rounded-xl text-emerald-300 group-hover:scale-110 transition-transform"><Shield size={24} /></div>
              <div>
                <h4 className="font-bold text-lg text-white">Secure Checkout</h4>
                <p className="text-sm text-emerald-200/60 font-medium">100% protected payments</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl transition hover:bg-white/15 group">
              <div className="bg-amber-500/20 p-3 rounded-xl text-amber-300 group-hover:scale-110 transition-transform"><Award size={24} /></div>
              <div>
                <h4 className="font-bold text-lg text-white">Premium Quality</h4>
                <p className="text-sm text-amber-200/60 font-medium">Hand-picked and verified items</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content (moved mt accordingly) ── */}
      <div className="mt-8"></div>

      {/* ── Main Content ── */}
      {loadingPage ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
        </div>
      ) : searchQuery ? (
        /* ── SEMANTIC SEARCH RESULTS ── */
        <div className="max-w-7xl mx-auto px-6 pb-20">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Semantic Results for "{searchQuery}"</h2>
            {!loadingSearch && (
              <p className="text-gray-500 mt-1 text-sm">
                {semanticSearchResults.length} AI-matched product{semanticSearchResults.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
          
          {loadingSearch ? (
            <div className="flex justify-center items-center py-20 gap-4 text-indigo-600">
               <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
               <p className="font-semibold text-lg">AI Semantic Search is thinking...</p>
            </div>
          ) : semanticSearchResults.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 flex flex-col items-center">
              <div className="bg-indigo-50 p-6 rounded-full mb-6 text-indigo-300"><Search size={64} /></div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No results for "{searchQuery}"</h3>
              <p className="text-gray-500">Try a different keyword or browse all products below.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              {semanticSearchResults.map(p => (
                <ProductCard 
                  key={p._id || p.product_id} 
                  product={{ ...p, _id: p._id || p.product_id }} 
                  onAddToCart={handleAddToCart} 
                  onToggleWishlist={handleToggleWishlist} 
                />
              ))}
            </div>
          )}

          {/* ML Recommendations based on search (Now covered by Semantic Search, but keeping logic if needed) */}
          {filteredProducts.length > 0 && (
            <div className="mt-12 border-t border-gray-100 pt-12">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-fuchsia-100 p-2 rounded-xl text-fuchsia-600"><Star size={22} /></div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Accessories & Alternatives</h2>
                  <p className="text-sm text-gray-500">AI-powered recommendations based on your search</p>
                </div>
              </div>
              {loadingSearch ? (
                <div className="flex gap-2 items-center text-fuchsia-600 font-medium py-10">
                  {[0, 75, 150].map(d => (
                    <div key={d} className="w-2 h-2 rounded-full bg-fuchsia-600 animate-ping" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              ) : recommendedForSearch.length > 0 ? (
                <div className="flex overflow-x-auto gap-6 pb-6 snap-x" style={{ scrollbarWidth: 'none' }}>
                  {recommendedForSearch.map((p, i) => (
                    <div key={p._id || p.product_id || i} className="w-[260px] sm:w-[280px] snap-start shrink-0 relative">
                      <div className="absolute -top-3 -left-2 z-10 bg-gradient-to-r from-fuchsia-500 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                        SMART MATCH
                      </div>
                      <ProductCard product={{ ...p, _id: p._id || p.product_id }} onAddToCart={handleAddToCart} onToggleWishlist={handleToggleWishlist} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No specific recommendations found.</p>
              )}
            </div>
          )}
        </div>
      ) : (
        /* ── HOME FEED ── */
        <div className="max-w-7xl mx-auto px-6 pb-20 space-y-16">

          {/* ── AI "Recommended For You" — only for logged-in users with history ── */}
          {showAISection && (
              <AIRecommendBanner
                loading={loadingML}
                items={mlRecommended}
                onAddToCart={handleAddToCart}
                onToggleWishlist={handleToggleWishlist}
              />
          )}

          {/* ── Trending Now ── */}
          {trending.length > 0 && (
            <section>
              <SectionHeader icon={TrendingUp} title="🔥 Trending Now" color="red" />
              <div className="flex overflow-x-auto gap-6 pb-6 snap-x" style={{ scrollbarWidth: 'none' }}>
                {trending.map(p => (
                  <div key={p._id} className="w-[260px] sm:w-[280px] snap-start shrink-0 relative">
                    <div className="absolute -top-3 -left-2 z-10 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">TRENDING</div>
                    <ProductCard product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleToggleWishlist} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Dynamic Category Rows ── */}
          {categoriesWithProducts.map(({ category, items }, index) => {
            const Icon = categoryIcons[index % categoryIcons.length];
            const color = categoryColors[index % categoryColors.length];
            const title = category;

            return (
              <section key={category}>
                <SectionHeader icon={Icon} title={title} color={color} />
                <div className="flex overflow-x-auto gap-6 pb-6 snap-x" style={{ scrollbarWidth: 'none' }}>
                  {items.map(p => (
                    <div key={p._id} className="w-[260px] sm:w-[280px] snap-start shrink-0">
                      <ProductCard product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleToggleWishlist} />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

        </div>
      )}

      {/* ── Footer ── */}
      <footer className="bg-[#0d1b2a] text-white border-t border-white/10 mt-16 px-4">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
            <div>
              <h4 className="text-sm font-black text-teal-400 uppercase tracking-widest mb-6">Products</h4>
              <ul className="space-y-3">
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">All Products</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">New Arrivals</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Bestsellers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-black text-teal-400 uppercase tracking-widest mb-6">Company</h4>
              <ul className="space-y-3">
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">About</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Careers</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Press</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-black text-teal-400 uppercase tracking-widest mb-6">Support</h4>
              <ul className="space-y-3">
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Help Center</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Returns</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Shipping</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-black text-teal-400 uppercase tracking-widest mb-6">Legal</h4>
              <ul className="space-y-3">
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Privacy</a></li>
                <li><a href="/" className="text-sm text-gray-400 hover:text-white transition-all">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500 font-medium font-sans italic">© {new Date().getFullYear()} EcomStore. All rights reserved.</p>
            <div className="flex gap-6 text-gray-500 text-xs uppercase tracking-tighter">
              <span>Secure Payments</span>
              <span>Global Shipping</span>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default Home;
