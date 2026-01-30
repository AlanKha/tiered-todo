import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import { useDeleteTodo, useUpdateTodo } from '../lib/queries'
import type { Todo } from '../lib/database.types'

interface ArchiveProps {
  todos: Todo[]
  userId: string | undefined
}

export function Archive({ todos, userId }: ArchiveProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const deleteTodo = useDeleteTodo()
  const updateTodo = useUpdateTodo()

  if (todos.length === 0) return null

  const handleRestore = (todo: Todo) => {
    if (!userId) return
    updateTodo.mutate({
      id: todo.id,
      userId,
      updates: { completed: false },
    })
  }

  const handleDelete = (todo: Todo) => {
    if (!userId) return
    deleteTodo.mutate({ id: todo.id, userId })
  }

  const handleClearAll = () => {
    if (!userId) return
    todos.forEach((todo) => {
      deleteTodo.mutate({ id: todo.id, userId })
    })
  }

  return (
    <div className="mt-6 pt-6 border-t border-[var(--color-border-light)]">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
      >
        <motion.svg
          animate={{ rotate: isExpanded ? 90 : 0 }}
          transition={{ duration: 0.2 }}
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </motion.svg>
        <span className="font-medium">Completed</span>
        <span className="text-xs text-[var(--color-text-tertiary)]">
          {todos.length}
        </span>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 space-y-1">
              {todos.map((todo) => (
                <motion.div
                  key={todo.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="group flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-[var(--color-surface)] transition-colors"
                >
                  <div className="w-4 h-4 rounded-full bg-[var(--color-success)] flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="flex-1 text-sm text-[var(--color-text-tertiary)] line-through truncate">
                    {todo.title}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleRestore(todo)}
                      className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-primary)] transition-colors"
                      title="Restore"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(todo)}
                      className="p-1 text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
                      title="Delete permanently"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {todos.length > 1 && (
              <button
                onClick={handleClearAll}
                className="mt-3 text-xs text-[var(--color-text-tertiary)] hover:text-[var(--color-danger)] transition-colors"
              >
                Clear all completed
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
