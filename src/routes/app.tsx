import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useTodos, useReorderTodos } from '../lib/queries'
import { TierColumn } from '../components/TierColumn'
import { TodoCard } from '../components/TodoCard'
import { MobileNav } from '../components/MobileNav'
import { Archive } from '../components/Archive'
import type { Todo, Tier } from '../lib/database.types'

export const Route = createFileRoute('/app')({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      throw redirect({ to: '/login' })
    }
  },
  component: AppPage,
})

const TIERS: { id: Tier; label: string; color: string }[] = [
  { id: 'urgent', label: 'Urgent', color: 'var(--color-urgent)' },
  { id: 'soon', label: 'Soon', color: 'var(--color-soon)' },
  { id: 'backlog', label: 'Backlog', color: 'var(--color-backlog)' },
]

function AppPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { data: todos = [], isLoading } = useTodos(user?.id)
  const reorderTodos = useReorderTodos()

  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeTier, setActiveTier] = useState<Tier>('urgent')

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const { todosByTier, completedTodos } = useMemo(() => {
    const grouped: Record<Tier, Todo[]> = {
      urgent: [],
      soon: [],
      backlog: [],
    }
    const completed: Todo[] = []

    todos.forEach((todo) => {
      if (todo.completed) {
        completed.push(todo)
      } else {
        grouped[todo.tier].push(todo)
      }
    })

    // Sort by position
    Object.keys(grouped).forEach((tier) => {
      grouped[tier as Tier].sort((a, b) => a.position - b.position)
    })

    // Sort completed by most recent first
    completed.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    return { todosByTier: grouped, completedTodos: completed }
  }, [todos])

  const activeTodo = useMemo(
    () => todos.find((t) => t.id === activeId),
    [todos, activeId]
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over || !user) return

    const activeItem = todos.find((t) => t.id === active.id)
    if (!activeItem || activeItem.completed) return

    // Determine target tier
    let targetTier: Tier = activeItem.tier
    let targetIndex = 0

    // Check if dropped over a tier column
    if (TIERS.some((t) => t.id === over.id)) {
      targetTier = over.id as Tier
      targetIndex = todosByTier[targetTier].length
    } else {
      // Dropped over another todo
      const overItem = todos.find((t) => t.id === over.id)
      if (overItem && !overItem.completed) {
        targetTier = overItem.tier
        const tierItems = todosByTier[targetTier]
        targetIndex = tierItems.findIndex((t) => t.id === over.id)
      }
    }

    // Calculate new positions for affected items
    const tierItems = [...todosByTier[targetTier]]

    // Remove item if it was in this tier
    if (activeItem.tier === targetTier) {
      const oldIndex = tierItems.findIndex((t) => t.id === active.id)
      tierItems.splice(oldIndex, 1)
    }

    // Insert at new position
    tierItems.splice(targetIndex, 0, activeItem)

    // Create updates
    const updates = tierItems.map((item, index) => ({
      id: item.id,
      tier: targetTier,
      position: index,
    }))

    // Add update for the moved item if tier changed
    if (activeItem.tier !== targetTier) {
      const existingUpdateIndex = updates.findIndex((u) => u.id === activeItem.id)
      if (existingUpdateIndex === -1) {
        updates.push({
          id: activeItem.id,
          tier: targetTier,
          position: targetIndex,
        })
      }
    }

    reorderTodos.mutate({ userId: user.id, updates })
  }

  const handleSignOut = async () => {
    await signOut()
    navigate({ to: '/login' })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-8 h-8 rounded-full bg-[var(--color-primary)]"
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[var(--color-background)]/80 backdrop-blur-xl border-b border-[var(--color-border-light)]">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[#5856D6] flex items-center justify-center">
                <svg
                  className="w-3.5 h-3.5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <h1 className="text-base font-semibold text-[var(--color-text-primary)] tracking-tight">
                Tiers
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {user?.user_metadata?.avatar_url ? (
                <img
                  src={user.user_metadata.avatar_url}
                  alt="Avatar"
                  className="w-7 h-7 rounded-full"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] text-xs font-medium">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
              )}
              <button
                onClick={handleSignOut}
                className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <MobileNav activeTier={activeTier} onTierChange={setActiveTier} tiers={TIERS} />

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 lg:px-10 py-4 pb-20 md:pb-4 flex flex-col flex-1 min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {/* Desktop: 3-column grid */}
            <div className="hidden md:grid md:grid-cols-3 gap-6 flex-1 min-h-0">
            {TIERS.map((tier) => (
              <TierColumn
                key={tier.id}
                tier={tier}
                todos={todosByTier[tier.id]}
                userId={user?.id}
              />
            ))}
          </div>

          {/* Mobile: Single column with tabs */}
          <div className="md:hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTier}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <TierColumn
                  tier={TIERS.find((t) => t.id === activeTier)!}
                  todos={todosByTier[activeTier]}
                  userId={user?.id}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <DragOverlay>
            {activeTodo ? (
              <TodoCard todo={activeTodo} isDragging userId={user?.id} />
            ) : null}
          </DragOverlay>
        </DndContext>
        </div>

        {/* Archive Section */}
        <Archive todos={completedTodos} userId={user?.id} />
      </main>
    </div>
  )
}
