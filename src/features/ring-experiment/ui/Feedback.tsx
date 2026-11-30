import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function Feedback({ children }: Readonly<{ children: ReactNode }>) {
  return <motion.div className="teaching-feedback" initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}>{children}</motion.div>;
}
