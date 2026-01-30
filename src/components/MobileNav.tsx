import { motion } from 'framer-motion'
import type { Tier } from '../lib/database.types'

interface MobileNavProps {
  activeTier: Tier
  onTierChange: (tier: Tier) => void
  tiers: { id: Tier; label: string; color: string }[]
}

export function MobileNav({ activeTier, onTierChange, tiers }: MobileNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--color-surface)]/90 backdrop-blur-xl border-t border-[var(--color-border-light)]">
      <div className="flex items-center justify-around h-16 px-4">
        {tiers.map((tier) => (
          <button
            key={tier.id}
            onClick={() => onTierChange(tier.id)}
            className="relative flex flex-col items-center gap-1 px-4 py-2"
          >
            {activeTier === tier.id && (
              <motion.div
                layoutId="activeTier"
                className="absolute inset-0 bg-[var(--color-primary)]/10 rounded-xl"
                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
              />
            )}
            <div
              className={`
                w-2.5 h-2.5 rounded-full transition-transform duration-200
                ${activeTier === tier.id ? 'scale-110' : 'scale-100'}
              `}
              style={{ backgroundColor: tier.color }}
            />
            <span
              className={`
                text-xs font-medium transition-colors duration-200
                ${activeTier === tier.id ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'}
              `}
            >
              {tier.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}
