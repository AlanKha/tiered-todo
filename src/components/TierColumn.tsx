import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

import { TodoCard } from './TodoCard'
import { AddTodo } from './AddTodo'
import type { Todo, Tier } from '../lib/database.types'

interface TierColumnProps {
  tier: { id: Tier; label: string; color: string }
  todos: Todo[]
  userId: string | undefined
}

export function TierColumn({ tier, todos, userId }: TierColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: tier.id,
  })

  // Only show incomplete tasks in the main view
  const activeTodos = todos.filter((t) => !t.completed)

  return (
    <div className="flex flex-col h-full">
      {/* Column Header */}
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: tier.color }}
        />
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
          {tier.label}
        </h2>
        {activeTodos.length > 0 && (
          <span className="text-xs text-[var(--color-text-tertiary)]">
            {activeTodos.length}
          </span>
        )}
      </div>

      {/* Todo List */}
      <div
        ref={setNodeRef}
        className={`
          rounded-xl p-3 transition-colors duration-200 flex-1 flex flex-col
          ${isOver ? 'bg-[var(--color-primary)]/5 ring-2 ring-[var(--color-primary)]/20' : 'bg-[var(--color-surface)]'}
        `}
        style={{
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <SortableContext items={activeTodos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-1.5">
            {activeTodos.map((todo) => (
              <TodoCard key={todo.id} todo={todo} userId={userId} />
            ))}
          </div>
        </SortableContext>

        {/* Empty state or spacer */}
        <div className="flex-1 flex items-center justify-center min-h-[40px]">
          {activeTodos.length === 0 && (
            <p className="text-xs text-[var(--color-text-tertiary)]">
              No tasks
            </p>
          )}
        </div>

        {/* Add Todo Input - always at bottom */}
        <AddTodo tier={tier.id} userId={userId} />
      </div>
    </div>
  )
}
