-- Tiered To-Do List Database Schema
-- Run this in your Supabase SQL Editor

-- Create the todos table
CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('urgent', 'soon', 'backlog')) DEFAULT 'backlog',
  completed BOOLEAN NOT NULL DEFAULT false,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create an index on user_id for faster queries
CREATE INDEX IF NOT EXISTS todos_user_id_idx ON public.todos(user_id);

-- Create an index on tier and position for sorted queries
CREATE INDEX IF NOT EXISTS todos_tier_position_idx ON public.todos(user_id, tier, position);

-- Enable Row Level Security
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own todos
CREATE POLICY "Users can view own todos" ON public.todos
  FOR SELECT
  USING (auth.uid() = user_id);

-- Create policy: Users can only insert their own todos
CREATE POLICY "Users can insert own todos" ON public.todos
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create policy: Users can only update their own todos
CREATE POLICY "Users can update own todos" ON public.todos
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Create policy: Users can only delete their own todos
CREATE POLICY "Users can delete own todos" ON public.todos
  FOR DELETE
  USING (auth.uid() = user_id);

-- Function to get the next position for a todo in a tier
CREATE OR REPLACE FUNCTION get_next_position(p_user_id UUID, p_tier TEXT)
RETURNS INTEGER AS $$
  SELECT COALESCE(MAX(position), -1) + 1
  FROM public.todos
  WHERE user_id = p_user_id AND tier = p_tier;
$$ LANGUAGE SQL;
