import { useState, useRef, useEffect } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'

import { useUpdateTodo, useDeleteTodo } from '../lib/queries'
import type { Todo } from '../lib/database.types'

interface TodoCardProps {
  todo: Todo
  isDragging?: boolean
  userId: string | undefined
}

export function TodoCard({ todo, isDragging = false, userId }: TodoCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const updateTodo = useUpdateTodo()
  const deleteTodo = useDeleteTodo()

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: todo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleToggleComplete = () => {
    if (!userId) return
    updateTodo.mutate({
      id: todo.id,
      userId,
      updates: { completed: !todo.completed },
    })
  }

  const handleDelete = () => {
    if (!userId) return
    deleteTodo.mutate({ id: todo.id, userId })
  }

  const handleSaveEdit = () => {
    if (!userId || !editTitle.trim()) {
      setEditTitle(todo.title)
      setIsEditing(false)
      return
    }

    if (editTitle.trim() !== todo.title) {
      updateTodo.mutate({
        id: todo.id,
        userId,
        updates: { title: editTitle.trim() },
      })
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveEdit()
    } else if (e.key === 'Escape') {
      setEditTitle(todo.title)
      setIsEditing(false)
    }
  }

  const cardContent = (
    <div
      className={`
        group relative flex items-center gap-2 py-2 px-2.5 rounded-lg
        bg-[var(--color-background)] border border-[var(--color-border-light)]
        hover:border-[var(--color-border)]
        transition-all duration-150
        ${isDragging || isSortableDragging ? 'shadow-lg ring-2 ring-[var(--color-primary)]/30' : ''}
      `}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="flex-shrink-0 p-0.5 text-[var(--color-text-tertiary)] opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing transition-opacity touch-none"
        aria-label="Drag to reorder"
      >
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M7 2a2 2 0 10.001 4.001A2 2 0 007 2zm0 6a2 2 0 10.001 4.001A2 2 0 007 8zm0 6a2 2 0 10.001 4.001A2 2 0 007 14zm6-8a2 2 0 10.001-4.001A2 2 0 0013 6zm0 2a2 2 0 10.001 4.001A2 2 0 0013 8zm0 6a2 2 0 10.001 4.001A2 2 0 0013 14z" />
        </svg>
      </button>

      {/* Checkbox */}
      <button
        onClick={handleToggleComplete}
        className={`
          flex-shrink-0 w-4 h-4 rounded-full border-[1.5px]
          flex items-center justify-center transition-all duration-150
          ${
            todo.completed
              ? 'bg-[var(--color-success)] border-[var(--color-success)]'
              : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'
          }
        `}
        aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {todo.completed && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-2.5 h-2.5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </motion.svg>
        )}
      </button>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-[var(--color-text-primary)] text-sm leading-tight focus:outline-none"
          />
        ) : (
          <p
            onClick={() => setIsEditing(true)}
            className="text-sm leading-tight cursor-text break-words text-[var(--color-text-primary)]"
          >
            {todo.title}
          </p>
        )}
      </div>

      {/* Delete Button */}
      <button
        onClick={handleDelete}
        className="flex-shrink-0 p-0.5 text-[var(--color-text-tertiary)] opacity-0 group-hover:opacity-100 hover:text-[var(--color-danger)] transition-all"
        aria-label="Delete task"
      >
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  )

  if (isDragging) {
    return cardContent
  }

  return (
    <div ref={setNodeRef} style={style} className={isSortableDragging ? 'opacity-50' : ''}>
      {cardContent}
    </div>
  )
}
