import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, User, Leaf, ChefHat, Search, Flame, Star, ClipboardList, BellRing, MapPin, Phone, Clock, AtSign } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCartStore } from '../../store/cartStore';
import MenuCard from '../../components/customer/MenuCard';
import CartDrawer from '../../components/customer/CartDrawer';
import type { MenuItem } from '../../store/cartStore';
import { groupMenuItems } from '../../utils/groupMenus';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import HeroSlider from '../../components/home3d/HeroSlider';
import { Marquee, PromiseText, CombosRail, FreshBand } from '../../components/home3d/Sections';
import { cafe } from '../../config/cafe';

interface Category {
  id: string;
  name: string;
  display_order: number;
}

export default function CustomerHome() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [scrolled, setScrolled] = useState(false);

  const { items: cartItems, setTableNumber, tableNumber } = useCartStore();
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = useCartStore.getState().getTotal();

  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const menuRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  useEffect(() => {
    fetchData();
    checkAuth();
    const params = new URLSearchParams(window.location.search);
    const table = params.get('table');
    if (table) setTableNumber(table);
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) setUser(session.user);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
    setIsProfileMenuOpen(false);
  }

  async function fetchData() {
    try {
      const [catsRes, menusRes] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('display_order'),
        supabase.from('menus').select(`*, menu_addons (*)`).eq('is_available', true),
      ]);
      if (catsRes.error || menusRes.error) throw catsRes.error || menusRes.error;
      setCategories(catsRes.data || []);
      setMenus(menusRes.data || []);
      setLoadState('ready');
    } catch (err) {
      console.error('Menu load failed', err);
      if (import.meta.env.DEV) {
        // database unreachable while developing: show sample data so the page can be checked
        const { sampleCategories, sampleMenus } = await import('../../dev/sampleMenu');
        setCategories(sampleCategories);
        setMenus(sampleMenus);
        setLoadState('ready');
      } else {
        setLoadState('error');
      }
    }
  }

  const scrollToEl = (el: HTMLElement | null, offset = 140) => {
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };
  const scrollToMenu = () => scrollToEl(menuRef.current, 70);

  const groupedMenus = categories.map(cat => {
    let catItems = menus.filter(m => m.category_id === cat.id);
    if (searchQuery) {
      catItems = catItems.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (activeFilter === 'Spicy') {
      catItems = catItems.filter(m => m.tags?.includes('Spicy 🌶️'));
    } else if (activeFilter === 'Bestseller') {
      catItems = catItems.filter(m => m.tags?.includes('Must Try ✨') || m.tags?.includes('Chef Special 👨‍🍳'));
    }
    return { ...cat, items: groupMenuItems(catItems) };
  }).filter(cat => cat.items.length > 0);

  const callWaiter = async () => {
    const tn = useCartStore.getState().tableNumber;
    if (!tn) return;
    await supabase.from('service_requests').insert([{ table_number: tn }]);
    alert('Waiter has been called to Table ' + tn);
  };

  const infoItems = [
    cafe.address && { icon: MapPin, label: 'Address', value: cafe.address, href: cafe.mapsUrl || undefined },
    cafe.hours && { icon: Clock, label: 'Hours', value: cafe.hours },
    cafe.phone && { icon: Phone, label: 'Phone', value: cafe.phone, href: `tel:${cafe.phone.replace(/\s/g, '')}` },
    cafe.instagram && { icon: AtSign, label: 'Instagram', value: '@' + cafe.instagram, href: `https://instagram.com/${cafe.instagram}` },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string }[];

  return (
    <div className="min-h-screen bg-ink pb-24 font-inter text-white selection:bg-flame/40 md:pb-0">
      {/* Header */}
      <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? 'bg-ink/85 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md' : 'bg-transparent'}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-flame text-black">
              <ChefHat className="h-6 w-6" />
            </div>
            <div className="leading-none">
              <h1 className="font-display text-2xl tracking-wide text-white">Yummy Express</h1>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-400">
                <Leaf className="h-3 w-3" /> 100% Pure Veg
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-xs font-semibold uppercase tracking-[0.2em] text-white/60 md:flex">
            <a href="#favourites" className="transition hover:text-flame">Favourites</a>
            <a href="#combos" className="transition hover:text-flame">Combos</a>
            <button onClick={scrollToMenu} className="uppercase tracking-[0.2em] transition hover:text-flame">Menu</button>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            {tableNumber && (
              <button onClick={callWaiter} className="flex items-center justify-center p-2 text-white/80 transition-colors hover:text-flame" title="Call Waiter">
                <BellRing className="h-6 w-6" />
              </button>
            )}
            <a href="/my-orders" className="hidden items-center justify-center p-2 text-white/80 transition-colors hover:text-flame sm:flex" title="My Orders">
              <ClipboardList className="h-6 w-6" />
            </a>

            <div className="relative hidden md:block">
              {user ? (
                <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className="flex items-center gap-2 p-2 text-white/80 transition-colors hover:text-flame" title="Profile">
                  <User className="h-6 w-6" />
                </button>
              ) : (
                <a href="/customer-login" className="flex items-center gap-2 p-2 text-white/80 transition-colors hover:text-flame" title="Login">
                  <User className="h-6 w-6" />
                </a>
              )}
              <AnimatePresence>
                {isProfileMenuOpen && user && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileMenuOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-ink-3 shadow-2xl"
                    >
                      <div className="flex flex-col py-2">
                        <a href="/my-orders" className="px-5 py-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-flame">Orders</a>
                        <button onClick={handleLogout} className="border-t border-white/10 px-5 py-3 text-left text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-flame">Logout</button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button onClick={() => setIsCartOpen(true)} className="ml-1 hidden items-center gap-2 rounded-full bg-flame px-4 py-2 text-sm font-bold text-black transition hover:bg-brand-gold md:flex">
              <ShoppingCart size={16} /> {cartCount > 0 ? cartCount : 'Order'}
            </button>
          </div>
        </div>
      </header>

      <HeroSlider menus={menus} onSeeMenu={scrollToMenu} />
      <Marquee />
      <PromiseText />
      <CombosRail onSeeMenu={scrollToMenu} />
      <FreshBand />

      {/* Full menu */}
      <section ref={menuRef} id="menu" className="relative bg-ink">
        <div className="mx-auto max-w-7xl px-5 pt-16 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-flame">Poora menu</p>
          <h2 className="mt-2 font-display text-6xl uppercase leading-none md:text-8xl">
            Kya <span className="font-script normal-case text-brand-gold">khaoge?</span>
          </h2>
        </div>

        {/* sticky categories + search */}
        <div className="sticky top-16 z-30 mt-8 border-b border-white/10 bg-ink/90 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => scrollToEl(categoryRefs.current[cat.id])}
                  className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:border-flame hover:text-flame focus:outline-none focus:ring-2 focus:ring-flame/30"
                >
                  {cat.name}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" />
                <input
                  ref={searchRef}
                  type="text"
                  placeholder="Search momos, pizza, shakes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-11 pr-4 text-white transition-all placeholder:text-white/35 focus:border-flame focus:outline-none focus:ring-1 focus:ring-flame/30"
                />
              </div>
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {['All', 'Spicy', 'Bestseller'].map(filter => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                      activeFilter === filter ? 'bg-flame text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/25'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {filter === 'Spicy' && <Flame className="h-3.5 w-3.5" />}
                      {filter === 'Bestseller' && <Star className="h-3.5 w-3.5" />}
                      {filter}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl space-y-14 px-5 py-10 lg:px-8">
          {loadState === 'loading' ? (
            <div className="flex h-64 items-center justify-center text-white/50">
              <p className="animate-pulse">Menu aa raha hai...</p>
            </div>
          ) : loadState === 'error' ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3 text-center text-white/60">
              <p>Menu abhi load nahi ho paaya. Thodi der mein dobara try karein.</p>
              <button onClick={() => { setLoadState('loading'); fetchData(); }} className="rounded-full bg-flame px-5 py-2 text-sm font-bold text-black">Retry</button>
            </div>
          ) : groupedMenus.length === 0 ? (
            <div className="py-12 text-center text-white/50">No items found matching your search.</div>
          ) : (
            groupedMenus.map(category => (
              <div key={category.id} ref={el => { categoryRefs.current[category.id] = el; }}>
                <h3 className="mb-5 flex items-center gap-3 font-display text-4xl uppercase tracking-wide text-white">
                  {category.name}
                  <span className="rounded-full border border-flame/30 bg-flame/10 px-2.5 py-0.5 font-inter text-xs font-semibold text-flame">
                    {category.items.length}
                  </span>
                </h3>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {category.items.map(groupedItem => (
                    <MenuCard key={groupedItem.baseName} groupedItem={groupedItem} />
                  ))}
                </div>
              </div>
            ))
          )}
        </main>
      </section>

      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-white/10 bg-ink-2">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 className="font-display text-7xl uppercase leading-[0.9] md:text-9xl">
            Aao, <span className="font-script normal-case text-flame">khao.</span>
          </h2>
          <p className="mt-3 font-script text-2xl text-brand-gold">{cafe.tagline}</p>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
            {[
              { n: '100%', l: 'Pure veg' },
              { n: String(menus.length || '—'), l: 'Items on the menu' },
              { n: String(categories.length || '—'), l: 'Categories' },
              { n: '7', l: 'Combo deals' },
            ].map(s => (
              <div key={s.l} className="bg-ink-2 p-5">
                <div className="font-display text-5xl text-white">{s.n}</div>
                <div className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">{s.l}</div>
              </div>
            ))}
          </div>

          {infoItems.length > 0 && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {infoItems.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-flame" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">{label}</div>
                    {href ? <a href={href} className="text-white/85 hover:text-flame">{value}</a> : <div className="text-white/85">{value}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={scrollToMenu} className="rounded-full bg-flame px-6 py-3 text-sm font-bold text-black transition hover:bg-brand-gold">Order now</button>
            <a href="/book-table" className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-flame hover:text-flame">Book a table</a>
          </div>

          <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/35 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Yummy Express Cafe. All rights reserved.</p>
            <div className="flex gap-6 text-xs text-white/25">
              <a href="/login" className="transition-colors hover:text-brand-gold">Admin Login</a>
              <a href="/staff" className="transition-colors hover:text-brand-gold">Staff Login</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Floating cart bar (desktop) */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            className="fixed bottom-0 left-0 right-0 z-40 hidden p-6 md:block"
          >
            <div className="mx-auto flex max-w-3xl">
              <button
                onClick={() => setIsCartOpen(true)}
                className="flex w-full items-center justify-between rounded-2xl bg-flame px-6 py-4 font-poppins font-bold text-black shadow-[0_10px_40px_rgba(255,122,26,0.35)] transition-all hover:scale-[1.02] active:scale-95"
              >
                <div className="flex flex-col items-start leading-tight">
                  <span className="text-sm font-medium uppercase tracking-wide text-black/70">{cartCount} Items Added</span>
                  <span className="text-xl">₹{cartTotal}</span>
                </div>
                <div className="flex items-center gap-2 text-lg">View Order <ShoppingCart size={20} /></div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile bottom navigation */}
      <div className="pb-safe fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-t border-white/10 bg-ink/95 pb-2 pt-2 backdrop-blur-md md:hidden">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex w-16 flex-col items-center justify-center gap-1 text-flame">
          <ChefHat size={22} />
          <span className="text-[10px] font-semibold">Home</span>
        </button>
        <button
          onClick={() => { scrollToMenu(); setTimeout(() => searchRef.current?.focus(), 600); }}
          className="flex w-16 flex-col items-center justify-center gap-1 text-white/60 transition-colors hover:text-white"
        >
          <Search size={22} />
          <span className="text-[10px] font-medium">Search</span>
        </button>
        <button onClick={() => setIsCartOpen(true)} className="relative flex w-16 flex-col items-center justify-center gap-1 text-white/60 transition-colors hover:text-white">
          <div className="relative">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-flame text-[9px] font-bold text-black">{cartCount}</span>
            )}
          </div>
          <span className="text-[10px] font-medium">Cart</span>
        </button>
        <button onClick={() => { window.location.href = user ? '/my-orders' : '/customer-login'; }} className="flex w-16 flex-col items-center justify-center gap-1 text-white/60 transition-colors hover:text-white">
          <User size={22} />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>
    </div>
  );
}
