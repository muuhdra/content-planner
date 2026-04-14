export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      networks: {
        Row: {
          id: string
          name: string
          slug: string
          icon: string | null
          color: string | null
          active_days: string[] | null
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          icon?: string | null
          color?: string | null
          active_days?: string[] | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          icon?: string | null
          color?: string | null
          active_days?: string[] | null
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          network_id: string
          name: string
          handle: string | null
          profile_url: string | null
          card_color: string | null
          description: string | null
          planned_posts_count: number | null
          weekly_publication_frequency: number | null
          publication_start_date: string | null
          active_days: string[] | null
          posts_per_day: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          network_id: string
          name: string
          handle?: string | null
          profile_url?: string | null
          card_color?: string | null
          description?: string | null
          planned_posts_count?: number | null
          weekly_publication_frequency?: number | null
          publication_start_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          network_id?: string
          name?: string
          handle?: string | null
          profile_url?: string | null
          card_color?: string | null
          description?: string | null
          planned_posts_count?: number | null
          weekly_publication_frequency?: number | null
          publication_start_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_network_id_fkey"
            columns: ["network_id"]
            isOneToOne: false
            referencedRelation: "networks"
            referencedColumns: ["id"]
          }
        ]
      }
      content_boards: {
        Row: {
          id: string
          profile_id: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_boards_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      tasks: {
        Row: {
          id: string
          profile_id: string
          title: string
          description: string | null
          status: 'todo' | 'in_progress' | 'waiting' | 'treated' | 'published'
          is_treated: boolean
          priority: 'low' | 'medium' | 'high'
          task_type: string | null
          due_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          title: string
          description?: string | null
          status?: 'todo' | 'in_progress' | 'waiting' | 'treated' | 'published'
          is_treated?: boolean
          priority?: 'low' | 'medium' | 'high'
          task_type?: string | null
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          title?: string
          description?: string | null
          status?: 'todo' | 'in_progress' | 'waiting' | 'treated' | 'published'
          is_treated?: boolean
          priority?: 'low' | 'medium' | 'high'
          task_type?: string | null
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      contents: {
        Row: {
          id: string
          profile_id: string
          board_id: string | null
          task_id: string | null
          title: string
          description: string | null
          content_type: string
          publication_status: 'draft' | 'ready' | 'scheduled' | 'published'
          publication_date: string | null
          external_link: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          profile_id: string
          board_id?: string | null
          task_id?: string | null
          title: string
          description?: string | null
          content_type?: string
          publication_status?: 'draft' | 'ready' | 'scheduled' | 'published'
          publication_date?: string | null
          external_link?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          profile_id?: string
          board_id?: string | null
          task_id?: string | null
          title?: string
          description?: string | null
          content_type?: string
          publication_status?: 'draft' | 'ready' | 'scheduled' | 'published'
          publication_date?: string | null
          external_link?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contents_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "content_boards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contents_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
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
