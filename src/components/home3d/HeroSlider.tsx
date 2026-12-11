import { useRef, useState } from 'react';
import {
  motion, AnimatePresence, useScroll, useTransform, useSpring,
  useMotionValueEvent, useReducedMotion,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus, Minus } from 'lucide-react';
import { heroDishes, cafe } from '../../config/cafe';
import { useCartStore, type MenuItem } from '../../store/cartStore';

// A tall section with a sticky stage: scrolling down moves through the dishes,
// the plate spins with the scroll and each dish slides in like a turntable.
export default function HeroSlider({ menus, onSeeMenu }: { menus: MenuItem[]; onSeeMenu: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const n = heroDishes.length;
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const { items: cartItems, addItem, updateQuantity } = useCartStore();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const i = Math.max(0, Math.min(n - 1, Math.floor(v * n)));
    if (i !== active) {
      setDir(i > active ? 1 : -1);
      setActive(i);
    }
  });

  const spinRaw = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const spin = useSpring(spinRaw, { stiffness: 60, damping: 20 });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  const goTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(n - 1, i));
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((clamped + 0.5) / n) * travel, behavior: 'smooth' });
  };

  const dish = heroDishes[active];
  const liveItem = menus.find((m) => m.name.toLowerCase().includes(dish.match));
  const price = liveItem?.price ?? dish.fallbackPrice;
  const inCart = liveItem
    ? cartItems.find((c) => c.id === liveItem.id && (!c.selectedAddons || c.selectedAddons.length === 0))
    : undefined;

  const enter = { opacity: 0, x: dir * 260, rotate: dir * 70, scale: 0.7 };
  const leave = { opacity: 0, x: dir * -260, rotate: dir * -70, scale: 0.7 };

  return (
    <section id="favourites" ref={sectionRef} style={{ height: `${n * 90 + 10}vh` }} className="relative">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* warm glow behind the plate */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(255,122,26,0.22),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 grain opacity-[0.07]" />

        {/* big faint word */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={dish.key + '-word'}
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -80 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 top-[24%] lg:top-[22%] text-center font-display uppercase leading-none text-transparent select-none text-[30vw] lg:text-[22vw] [-webkit-text-stroke:2px_rgba(255,179,0,0.28)]"
          >
            {dish.bgWord}
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] content-center gap-4 px-5 pt-20 pb-24 lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-6 lg:px-8 lg:pt-16">
          {/* text */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            <p className="mb-4 hidden font-script text-2xl text-brand-gold lg:block">{cafe.tagline}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={dish.key + '-text'}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="font-display text-4xl leading-none text-flame lg:text-7xl">
                  {String(active + 1).padStart(2, '0')}
                </div>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/50">{dish.kicker}</p>
                <h2 className="mt-1 font-poppins text-2xl font-bold leading-tight text-white sm:text-3xl lg:mt-2 lg:text-5xl">
                  {dish.name}
                  <span className="block font-script text-3xl font-normal text-flame sm:text-4xl lg:text-6xl">{dish.accent}</span>
                </h2>
                <p className="mt-2 line-clamp-2 max-w-sm text-sm leading-relaxed text-white/60 lg:mt-3 lg:line-clamp-none">{dish.description}</p>
                <div className="mt-4 flex items-center gap-4 lg:mt-5">
                  <span className="font-poppins text-3xl font-bold text-white">₹{price}</span>
                  {liveItem ? (
                    inCart ? (
                      <div className="flex h-11 items-center overflow-hidden rounded-full border border-flame/40 bg-flame/10">
                        <button aria-label="Remove one" onClick={() => updateQuantity(inCart.cartItemId, inCart.quantity - 1)} className="flex h-full w-11 items-center justify-center text-flame hover:bg-flame hover:text-black">
                          <Minus size={16} strokeWidth={3} />
                        </button>
                        <span className="w-6 text-center font-bold text-white">{inCart.quantity}</span>
                        <button aria-label="Add one" onClick={() => updateQuantity(inCart.cartItemId, inCart.quantity + 1)} className="flex h-full w-11 items-center justify-center text-flame hover:bg-flame hover:text-black">
                          <Plus size={16} strokeWidth={3} />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => addItem(liveItem)} className="flex h-11 items-center gap-2 rounded-full bg-flame px-6 font-poppins text-sm font-bold text-black transition hover:scale-105 hover:bg-brand-gold active:scale-95">
                        <Plus size={16} strokeWidth={3} /> Add
                      </button>
                    )
                  ) : (
                    <button onClick={onSeeMenu} className="h-11 rounded-full border border-white/20 px-6 text-sm font-semibold text-white transition hover:border-flame hover:text-flame">
                      See menu
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* dish */}
          <div className="order-1 flex items-center justify-center lg:order-2 lg:col-span-5">
            <div className="relative aspect-square w-[min(66vw,40svh)] max-w-[520px] lg:w-full">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={dish.key + '-img'}
                  initial={reduce ? { opacity: 0 } : enter}
                  animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : leave}
                  transition={{ type: 'spring', stiffness: 70, damping: 16 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <motion.img
                    src={dish.image}
                    alt={`${dish.name} ${dish.accent}`}
                    style={dish.spin && !reduce ? { rotate: spin } : undefined}
                    animate={!dish.spin && !reduce ? { y: [0, -14, 0], rotate: [-2, 2, -2] } : undefined}
                    transition={!dish.spin ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : undefined}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_40px_50px_rgba(0,0,0,0.7)]"
                    draggable={false}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* list of favourites */}
          <div className="order-3 hidden lg:col-span-3 lg:block">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/40">Aaj ke favourites</p>
            <ul className="space-y-1">
              {heroDishes.map((d, i) => (
                <li key={d.key}>
                  <button
                    onClick={() => goTo(i)}
                    className={`group flex w-full items-center gap-3 border-b py-2.5 text-left text-sm transition ${
                      i === active ? 'border-flame text-white' : 'border-white/10 text-white/45 hover:text-white/80'
                    }`}
                  >
                    <span className={`font-display text-base ${i === active ? 'text-flame' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-medium">{d.name} {d.accent}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* arrows + progress */}
        <div className="absolute bottom-6 right-5 z-20 hidden gap-3 md:flex lg:right-8">
          <button aria-label="Previous dish" onClick={() => goTo(active - 1)} disabled={active === 0} className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition hover:border-flame hover:text-flame disabled:opacity-30">
            <ChevronLeft size={20} />
          </button>
          <button aria-label="Next dish" onClick={() => goTo(active + 1)} disabled={active === n - 1} className="flex h-12 w-12 items-center justify-center rounded-full bg-flame text-black transition hover:bg-brand-gold disabled:opacity-30">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/5">
          <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-flame" />
        </div>
        <p className="absolute bottom-7 left-5 z-20 hidden text-[10px] font-semibold uppercase tracking-[0.3em] text-white/35 sm:block lg:left-8">
          Scroll karo, agli dish aayegi
        </p>
      </div>
    </section>
  );
}
