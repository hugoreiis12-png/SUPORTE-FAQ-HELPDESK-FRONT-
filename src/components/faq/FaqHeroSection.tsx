import { motion } from 'motion/react';
import { HelpCircle, Search } from 'lucide-react';
import { ColdEmailCrowdHero } from '../ui/cold-email-crowd-hero';

interface FaqHeroSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  faqCount: number;
  resolvedCount: number;
  openCount: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function FaqHeroSection({
  searchQuery,
  onSearchChange,
  onCreate,
  faqCount,
  resolvedCount,
  openCount,
}: FaqHeroSectionProps) {
  return (
    <section
      id="entrada-faq"
      className="grid grid-cols-1 items-stretch gap-8 border-b border-[#D6DCC8] pb-10 lg:grid-cols-12"
    >
      <div className="flex flex-col justify-between lg:col-span-6">
        <div>
          <motion.p
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="text-xs font-semibold tracking-wide text-[#2D6A45]"
          >
            Comprove · Central de FAQ e Ocorrências
          </motion.p>
          <h1 className="mt-3 text-balance text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
            <motion.span
              initial={{ opacity: 0, x: -28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
              className="block text-[#2D6A45]"
            >
              PERGUNTAS
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: -28 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE }}
              className="block text-[#11140d]"
            >
              FREQUENTES
            </motion.span>
          </h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.28, ease: EASE }}
            className="mt-4 max-w-xl text-base leading-relaxed text-[#5E6B60]"
          >
            Consulte o Top 10 de dúvidas e incidentes mais perguntados na Comprove, filtre pelo
            status de resolução ou abra um novo registro com captura de tela.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.15, ease: EASE }}
          className="mt-7 space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#2D6A45] px-5 text-sm font-semibold text-[#F9FAF5] transition-colors hover:bg-[#245a3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A45]"
            >
              <HelpCircle className="h-4 w-4" />
              Não encontrou sua resposta?
            </button>

            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6B60]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por escrita..."
                aria-label="Buscar por escrita no FAQ"
                className="h-11 w-full rounded-xl border border-[#D6DCC8] bg-[#FDFDF9] pl-10 pr-4 text-sm text-[#1E2B22] placeholder:text-[#5E6B60]/70 focus:border-[#2D6A45] focus:outline-none focus:ring-2 focus:ring-[#2D6A45]/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5E6B60]">
            <span className="tabular-nums">
              <strong className="font-semibold text-[#1E2B22]">{faqCount}</strong> FAQs cadastrados
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#2D6A45]">{resolvedCount}</strong> resolvidos
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-semibold text-[#E0732A]">{openCount}</strong> em análise ou
              pendentes
            </span>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
        className="lg:col-span-6"
      >
        <div className="h-full min-h-[400px] overflow-hidden rounded-2xl border border-[#D6DCC8] bg-[#FDFDF9] lg:min-h-[440px]">
          <ColdEmailCrowdHero className="h-full min-h-[400px] lg:min-h-[440px]" />
        </div>
      </motion.div>
    </section>
  );
}
