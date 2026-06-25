export type Habit = {
  id: string
  user_id: string
  name: string
  color: string | null
  letter: string | null
  frequency: string | null
  goal_type: string | null
  goal_description: string | null
  reminder_enabled: boolean | null
  reminder_time: string | null
  archived: boolean
  sort_order: number | null
  created_at: string
}

export type Completion = {
  id: string
  habit_id: string
  user_id: string
  completed_date: string
  created_at: string
}

export type Profile = {
  id: string
  display_name: string | null
  avatar_initials: string | null
  onboarding_done: boolean | null
  created_at: string
  updated_at: string
}
