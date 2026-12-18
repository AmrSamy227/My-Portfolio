import { motion } from 'framer-motion';

interface SectionHeadingProps {
  number: string;
  label: string;
  title: string;
  description?: string;
}

export function SectionHeading({ number, label, title, description }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[var(--border)] pb-8 mb-12"
    >
      <div className="flex items-start gap-5">
        <span
          className="font-mono text-4xl sm:text-5xl font-light tracking-tight text-transparent select-none leading-none pt-1"
          style={{ WebkitTextStroke: '1px rgba(165, 216, 255, 0.45)' }}
          aria-hidden="true"
        >
          {number}
        </span>
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#38bdf8]">
            {label}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#f4f7ff] leading-[1.1]">
            {title}
          </h2>
        </div>
      </div>
      {description && (
        <p className="max-w-md text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
}
