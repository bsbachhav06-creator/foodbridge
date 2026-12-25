import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface SwapCardItem {
  id: string | number;
  content: React.ReactNode;
}

interface CardSwapProps {
  cards: SwapCardItem[];
  activeIndex?: number;
  onSelectIndex?: (index: number) => void;
  autoPlayMs?: number;
  paused?: boolean;
}

export const CardSwap: React.FC<CardSwapProps> = ({
  cards,
  activeIndex,
  onSelectIndex,
  autoPlayMs = 4000,
  paused = false,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIdx = activeIndex ?? internalIndex;
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (paused || prefersReduced || cards.length <= 1) return;
    const timer = setInterval(() => {
      const next = (currentIdx + 1) % cards.length;
      if (onSelectIndex) onSelectIndex(next);
      else setInternalIndex(next);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [currentIdx, paused, prefersReduced, cards.length, autoPlayMs, onSelectIndex]);

  const handleNext = () => {
    const next = (currentIdx + 1) % cards.length;
    if (onSelectIndex) onSelectIndex(next);
    else setInternalIndex(next);
  };

  return (
    <div className="relative select-none" onClick={handleNext} title="Click to advance stage">
      <div className="relative min-h-[195px]">
        <AnimatePresence mode="popLayout">
          {cards.map((card, idx) => {
            const offset = (idx - currentIdx + cards.length) % cards.length;
            if (offset > 2) return null;
            const isFront = offset === 0;
            return (
              <motion.div
                key={card.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
                animate={{
                  opacity: isFront ? 1 : 1 - offset * 0.28,
                  y: offset * 10,
                  scale: 1 - offset * 0.035,
                  zIndex: cards.length - offset,
                }}
                exit={prefersReduced ? undefined : { opacity: 0, x: -24, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className={isFront ? 'relative cursor-pointer' : 'absolute inset-0 pointer-events-none'}
              >
                {card.content}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
