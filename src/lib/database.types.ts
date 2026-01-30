export type Tier = 'urgent' | 'soon' | 'backlog'

export interface Todo {
  id: string
  user_id: string
  title: string
  tier: Tier
  completed: boolean
  position: number
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      todos: {
        Row: Todo
        Insert: Omit<Todo, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Omit<Todo, 'id' | 'user_id'>>
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      tier: Tier
    }
  }
}
