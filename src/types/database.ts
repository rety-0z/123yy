export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      name_lists: {
        Row: {
          id: number
          first_names: string[]
          last_names: string[]
          selected_domains: string[]
          updated_at: string
        }
        Insert: {
          id?: number
          first_names?: string[]
          last_names?: string[]
          selected_domains?: string[]
          updated_at?: string
        }
        Update: {
          id?: number
          first_names?: string[]
          last_names?: string[]
          selected_domains?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      history: {
        Row: {
          id: string
          first_name: string
          last_name: string
          email: string
          created_at: string
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          email?: string
          created_at?: string
        }
        Relationships: []
      }
      used_pairs: {
        Row: {
          pair_key: string
          history_id: string | null
        }
        Insert: {
          pair_key: string
          history_id?: string | null
        }
        Update: {
          pair_key?: string
          history_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'used_pairs_history_id_fkey'
            columns: ['history_id']
            isOneToOne: false
            referencedRelation: 'history'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type NameLists = Database['public']['Tables']['name_lists']['Row']
export type History = Database['public']['Tables']['history']['Row']
export type UsedPair = Database['public']['Tables']['used_pairs']['Row']

// Available email domains
export const AVAILABLE_DOMAINS = [
  'gmail.com',
  'outlook.com',
  'hotmail.com',
  'yahoo.com',
  'icloud.com',
  'proton.me',
] as const

export type EmailDomain = typeof AVAILABLE_DOMAINS[number]
