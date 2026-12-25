import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface AnimatedListProps<T> {
  items: T[];
  keyExtractor: (item: T, index: number) => string | number;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  staggerSec?: number;
}

export function AnimatedList<T>({
  items,
  keyExtractor,
  renderItem,
  className = 'space-y-3',
  staggerSec = 0.045,
}: AnimatedListProps<T>) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={className}>
      {items.map((item, idx) =>
        prefersReduced ? (
          <div key={keyExtractor(item, idx)}>{renderItem(item, idx)}</div>
        ) : (
          <motion.div
            key={keyExtractor(item, idx)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: Math.min(idx * staggerSec, 0.4),
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {renderItem(item, idx)}
          </motion.div>
        )
      )}
    </div>
  );
}
