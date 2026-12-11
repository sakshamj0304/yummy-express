import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { marqueeRows, promiseText, combos, heroDishes } from '../../config/cafe';

/* ---------- running text band ---------- */
export function Marquee() {
  return (
    <section aria-hidden className="relative overflow-hidden border-y border-white/10 bg-ink-2 py-6">
      {marqueeRows.map((row, r) => {
        const words = [...row, ...row, ...row, ...row];
        return (
          <div key={r} className={`flex w-max gap-8 whitespace-nowrap py-1 ${r === 0 ? 'animate-marquee' : 'animate-marquee-rev'}`}>
            {words.map((w, i) => (
              <span key={i} className="flex items-center gap-8">
                <span className={`font-display text-5xl uppercase md:text-7xl ${
                  (i + r) % 2 === 0 ? 'text-white' : 'text-transparent [-webkit-text-stroke:1.5px_#FF7A1A]'
                }`}>{w}</span>
                <span className="text-2xl text-brand-gold">✦</span>
              </span>
            ))}
          </div>
        );
      })}
    </section>
  );
}

/* ---------- paragraph that lights up word by word ---------- */
function Word({ children, progress, range }: { children: ReactNode; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{children}</motion.span>;
}

export function PromiseText() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const tokens = promiseText.split(/\s+/);
  const images = Object.fromEntries(heroDishes.map((d) => [d.key, d.image]));

  return (
    <section className="mx-auto max-w-5xl px-5 py-24 md:py-36 lg:px-8">
      <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.3em] text-flame">Hamara promise</p>
      <div ref={ref} className="font-poppins text-3xl font-semibold leading-snug text-white md:text-5xl md:leading-[1.2]">
        {tokens.map((t, i) => {
          const range: [number, number] = [i / tokens.length, (i + 1) / tokens.length];
          const m = t.match(/^\{(\w+)\}$/);
          if (m && images[m[1]]) {
            return (
              <Word key={i} progress={scrollYProgress} range={range}>
                <img src={images[m[1]]} alt="" className="inline-block h-[1em] w-[1.6em] rounded-full bg-white/10 object-contain align-[-0.12em]" />
              </Word>
            );
          }
          const accent = /good|mood\.?|veg,?/i.test(t);
          return (
            <Word key={i} progress={scrollYProgress} range={range}>
              <span className={accent ? 'font-script font-normal text-flame' : ''}>{t}</span>
            </Word>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- combos rail that moves sideways as you scroll down ---------- */
export function CombosRail({ onSeeMenu }: { onSeeMenu: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-72%']);

  return (
    <section id="combos" ref={ref} className="relative h-[320vh] bg-ink-2">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-8 w-full max-w-7xl px-5 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-flame">Combos · Paisa vasool</p>
          <h2 className="mt-2 font-display text-6xl uppercase leading-none text-white md:text-8xl">
            Combo <span className="font-script normal-case text-brand-gold">deals</span>
          </h2>
        </div>
        <motion.div style={{ x }} className="flex w-max gap-6 pl-5 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {combos.map((c, i) => (
            <article
              key={c.name}
              className="group relative flex h-[58svh] max-h-[460px] w-[78vw] max-w-[340px] shrink-0 flex-col overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-b from-[#1c1c1c] to-[#111] p-6"
            >
              <span className="font-display text-4xl text-white/15">{String(i + 1).padStart(2, '0')}</span>
              <div className="relative flex flex-1 items-center justify-center">
                <div className="absolute h-40 w-40 rounded-full bg-flame/20 blur-3xl" />
                <img src={c.image} alt="" loading="lazy" className="relative max-h-[22svh] max-w-[75%] object-contain drop-shadow-[0_25px_30px_rgba(0,0,0,0.6)] transition duration-500 group-hover:-rotate-6 group-hover:scale-110" />
              </div>
              <h3 className="font-poppins text-xl font-bold text-white">{c.name} <span className="text-brand-gold">Combo</span></h3>
              <p className="mt-1 min-h-[2.5rem] text-xs leading-relaxed text-white/55">{c.items}</p>
              <div className="mt-4 flex items-end justify-between">
                <span className="font-display text-5xl leading-none text-flame">@₹{c.price}</span>
                <button onClick={onSeeMenu} className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white transition hover:border-flame hover:text-flame">
                  Order
                </button>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- FRESH: giant word filled with food ---------- */
export function FreshBand() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const bgPos = useTransform(scrollYProgress, [0, 1], ['50% 20%', '50% 80%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1, 1.08]);

  return (
    <section ref={ref} className="relative overflow-hidden py-20 md:py-28">
      <motion.h2
        style={{ backgroundPosition: bgPos, scale, backgroundImage: 'url(/dishes/pizza.webp)' }}
        className="text-center font-display text-[30vw] uppercase leading-[0.85] text-transparent [background-clip:text] [-webkit-background-clip:text] [background-size:120%]"
      >
        Fresh
      </motion.h2>
      <p className="mt-2 text-center font-script text-3xl text-white/80 md:text-5xl">
        Garma garam, <span className="text-flame">abhi banega.</span>
      </p>
    </section>
  );
}
