import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'
import type { Todo, Tier } from './database.types'

// Query key factory
export const todoKeys = {
  all: ['todos'] as const,
  lists: () => [...todoKeys.all, 'list'] as const,
  list: (userId: string) => [...todoKeys.lists(), userId] as const,
}

// Fetch all todos for user
export function useTodos(userId: string | undefined) {
  return useQuery({
    queryKey: todoKeys.list(userId || ''),
    queryFn: async () => {
      if (!userId) return []

      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .order('position', { ascending: true })

      if (error) throw error
      return (data || []) as Todo[]
    },
    enabled: !!userId,
  })
}

// Add a new todo
export function useAddTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      userId,
      title,
      tier,
    }: {
      userId: string
      title: string
      tier: Tier
    }) => {
      // Get the next position
      const { data: existing } = await supabase
        .from('todos')
        .select('position')
        .eq('user_id', userId)
        .eq('tier', tier)
        .order('position', { ascending: false })
        .limit(1)

      const nextPosition = existing && existing.length > 0 ? (existing[0] as { position: number }).position + 1 : 0

      const { data, error } = await supabase
        .from('todos')
        .insert({
          user_id: userId,
          title,
          tier,
          position: nextPosition,
          completed: false,
        })
        .select()
        .single()

      if (error) throw error
      return data as Todo
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: todoKeys.list(data.user_id) })
    },
  })
}

// Update a todo
export function useUpdateTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      userId,
      updates,
    }: {
      id: string
      userId: string
      updates: Partial<Pick<Todo, 'title' | 'tier' | 'completed' | 'position'>>
    }) => {
      const { data, error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { ...(data as Todo), userId }
    },
    onMutate: async ({ id, userId, updates }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: todoKeys.list(userId) })

      // Snapshot the previous value
      const previousTodos = queryClient.getQueryData<Todo[]>(todoKeys.list(userId))

      // Optimistically update
      queryClient.setQueryData<Todo[]>(todoKeys.list(userId), (old) =>
        old?.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo))
      )

      return { previousTodos }
    },
    onError: (_err, { userId }, context) => {
      // Roll back on error
      if (context?.previousTodos) {
        queryClient.setQueryData(todoKeys.list(userId), context.previousTodos)
      }
    },
    onSettled: (_data, _error, { userId }) => {
      queryClient.invalidateQueries({ queryKey: todoKeys.list(userId) })
    },
  })
}

// Delete a todo
export function useDeleteTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, userId }: { id: string; userId: string }) => {
      const { error } = await supabase.from('todos').delete().eq('id', id)

      if (error) throw error
      return { id, userId }
    },
    onMutate: async ({ id, userId }) => {
      await queryClient.cancelQueries({ queryKey: todoKeys.list(userId) })

      const previousTodos = queryClient.getQueryData<Todo[]>(todoKeys.list(userId))

      queryClient.setQueryData<Todo[]>(todoKeys.list(userId), (old) =>
        old?.filter((todo) => todo.id !== id)
      )

      return { previousTodos }
    },
    onError: (_err, { userId }, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(todoKeys.list(userId), context.previousTodos)
      }
    },
    onSettled: (_data, _error, { userId }) => {
      queryClient.invalidateQueries({ queryKey: todoKeys.list(userId) })
    },
  })
}

// Reorder todos (for drag and drop)
export function useReorderTodos() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      userId,
      updates,
    }: {
      userId: string
      updates: { id: string; tier: Tier; position: number }[]
    }) => {
      // Update all todos in a batch
      const promises = updates.map(({ id, tier, position }) =>
        supabase.from('todos').update({ tier, position }).eq('id', id)
      )

      const results = await Promise.all(promises)
      const errors = results.filter((r) => r.error)

      if (errors.length > 0) {
        throw new Error('Failed to update some todos')
      }

      return { userId }
    },
    onMutate: async ({ userId, updates }) => {
      await queryClient.cancelQueries({ queryKey: todoKeys.list(userId) })

      const previousTodos = queryClient.getQueryData<Todo[]>(todoKeys.list(userId))

      // Optimistically update positions
      queryClient.setQueryData<Todo[]>(todoKeys.list(userId), (old) => {
        if (!old) return old
        return old.map((todo) => {
          const update = updates.find((u) => u.id === todo.id)
          if (update) {
            return { ...todo, tier: update.tier, position: update.position }
          }
          return todo
        })
      })

      return { previousTodos }
    },
    onError: (_err, { userId }, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(todoKeys.list(userId), context.previousTodos)
      }
    },
    onSettled: (_data, _error, { userId }) => {
      queryClient.invalidateQueries({ queryKey: todoKeys.list(userId) })
    },
  })
}
