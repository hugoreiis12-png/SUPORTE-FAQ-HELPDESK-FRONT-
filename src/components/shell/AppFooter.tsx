import { motion } from 'motion/react';

interface AppFooterProps {
  description: string;
}

export function AppFooter({ description }: AppFooterProps) {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-[#D6DCC8] bg-[#FDFDF9]"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#5E6B60] sm:flex-row sm:items-center sm:px-6">
        <div>
          <span className="font-semibold text-[#1E2B22]">Comprove</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>{description}</span>
        </div>
      </div>
    </motion.footer>
  );
}
