import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { useAddTodo } from '../lib/queries'
import type { Tier } from '../lib/database.types'

interface AddTodoProps {
  tier: Tier
  userId: string | undefined
}

export function AddTodo({ tier, userId }: AddTodoProps) {
  const [title, setTitle] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const addTodo = useAddTodo()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim() || !userId) return

    addTodo.mutate(
      { userId, title: title.trim(), tier },
      {
        onSuccess: () => {
          setTitle('')
        },
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2">
      <div
        className={`
          flex items-center gap-1.5 py-1.5 px-2 rounded-lg border transition-all duration-150
          ${
            isFocused
              ? 'border-[var(--color-primary)]/50 bg-[var(--color-surface)]'
              : 'border-transparent bg-[var(--color-border-light)]/50'
          }
        `}
      >
        <span className="text-[var(--color-text-tertiary)]">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </span>
        <input
          type="text"
          placeholder="Add task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="flex-1 bg-transparent text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none"
        />
        <AnimatePresence>
          {title.trim() && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              type="submit"
              disabled={addTodo.isPending}
              className="px-2 py-0.5 text-xs font-medium text-white bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] rounded transition-colors disabled:opacity-50"
            >
              Add
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}
