import { useEffect, useRef, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';

function useCountUp(target, inView) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, target, {
      duration: 2.4,
      ease: 'easeOut',
      onUpdate: (v) => setVal(Math.floor(v)),
    });
    return () => controls.stop();
  }, [target, inView]);
  return val;
}

export default function StatsCounter({ stats }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.4, once: true });
  const locations = useCountUp(stats.locations, inView);
  const districts = useCountUp(stats.districts, inView);
  const staff = useCountUp(stats.staff_current, inView);

  const Item = ({ value, label }) => (
    <motion.div
      className="glass px-5 py-5 text-center overflow-hidden"
      whileHover={{ y: -3, boxShadow: '0 0 60px rgba(41,255,202,0.25)' }}
    >
      <div className="font-display text-2xl sm:text-3xl md:text-4xl text-packrs-teal tabular-nums leading-none truncate drop-shadow-[0_0_18px_rgba(41,255,202,0.45)]">
        {value.toLocaleString()}
      </div>
      <div className="mt-2 text-[10px] sm:text-xs uppercase tracking-[0.18em] text-white/60 truncate">
        {label}
      </div>
    </motion.div>
  );

  return (
    <div ref={ref} className="grid grid-cols-3 gap-3">
      <Item value={locations} label="Destinations" />
      <Item value={districts} label="Districts" />
      <Item value={staff} label="Crew on road" />
    </div>
  );
}
