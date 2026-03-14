import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SHOWCASE_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1631214524020-5e18d9765176?auto=format&fit=crop&q=80&w=2000",
    name: "Range Rover",
    color: "#c5a368"
  },
  {
    url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=2000",
    name: "Jaguar F-Type",
    color: "#ef4444"
  },
  {
    url: "https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&q=80&w=2000",
    name: "Land Rover Defender",
    color: "#166534"
  },
  {
    url: "https://images.unsplash.com/photo-1590362891175-379401241c40?auto=format&fit=crop&q=80&w=2000",
    name: "Discovery",
    color: "#0369a1"
  }
];

export const DynamicShowcase: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % SHOWCASE_IMAGES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const current = SHOWCASE_IMAGES[currentIndex];

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Background Transitions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.url}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 0.15, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${current.url})` }}
        />
      </AnimatePresence>

      {/* Dynamic Color Glow */}
      <motion.div
        animate={{
          backgroundColor: current.color,
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] blur-[150px] rounded-full mix-blend-screen"
      />

      <motion.div
        animate={{
          backgroundColor: current.color,
          opacity: [0.05, 0.15, 0.05]
        }}
        transition={{ duration: 5, repeat: Infinity, delay: 1 }}
        className="absolute -bottom-[10%] -right-[5%] w-[40%] h-[40%] blur-[120px] rounded-full mix-blend-screen"
      />

      {/* Vertical Car Rail (The "Crazy" Part) */}
      <div className="absolute right-0 top-0 bottom-0 w-32 md:w-48 border-l border-white/5 bg-black/20 backdrop-blur-sm flex flex-col items-center justify-center space-y-12 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black z-10" />

        <div className="relative h-full flex flex-col items-center justify-around z-0">
          {SHOWCASE_IMAGES.map((img, idx) => {
            const isActive = idx === currentIndex;
            return (
              <motion.div
                key={img.url}
                animate={{
                  opacity: isActive ? 1 : 0.2,
                  scale: isActive ? 1.2 : 0.8,
                  x: isActive ? -20 : 0
                }}
                className="relative w-24 md:w-32 aspect-[3/4] overflow-hidden border border-white/10 group cursor-pointer pointer-events-auto"
                onClick={() => setCurrentIndex(idx)}
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className="absolute inset-0 w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />

                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute left-0 top-0 bottom-0 w-1"
                    style={{ backgroundColor: img.color }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Vertical Text */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20">
          <p className="vertical-text text-[10px] tracking-[0.8em] text-white/20 uppercase font-bold whitespace-nowrap">
            Product Showcase
          </p>
        </div>
      </div>

      <style>{`
        .vertical-text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
        }
      `}</style>
    </div>
  );
};
