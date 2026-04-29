export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      charities: {
        Row: {
          created_at: string
          description: string
          id: string
          image_url: string | null
          is_featured: boolean
          name: string
          upcoming_events: Json
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          name: string
          upcoming_events?: Json
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          is_featured?: boolean
          name?: string
          upcoming_events?: Json
        }
        Relationships: []
      }
      draw_entries: {
        Row: {
          created_at: string
          draw_month_id: string
          id: string
          matched_count: number
          paid_at: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          prize_amount: number
          proof_url: string | null
          user_id: string
          user_scores: number[]
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          draw_month_id: string
          id?: string
          matched_count: number
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          prize_amount?: number
          proof_url?: string | null
          user_id: string
          user_scores: number[]
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          draw_month_id?: string
          id?: string
          matched_count?: number
          paid_at?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          prize_amount?: number
          proof_url?: string | null
          user_id?: string
          user_scores?: number[]
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "draw_entries_draw_month_id_fkey"
            columns: ["draw_month_id"]
            isOneToOne: false
            referencedRelation: "draw_months"
            referencedColumns: ["id"]
          },
        ]
      }
      draw_months: {
        Row: {
          created_at: string
          draw_logic: Database["public"]["Enums"]["draw_logic"]
          drawn_numbers: number[] | null
          id: string
          jackpot_carry_forward: number
          month_year: string
          prize_pool_total: number
          status: Database["public"]["Enums"]["draw_status"]
        }
        Insert: {
          created_at?: string
          draw_logic?: Database["public"]["Enums"]["draw_logic"]
          drawn_numbers?: number[] | null
          id?: string
          jackpot_carry_forward?: number
          month_year: string
          prize_pool_total?: number
          status?: Database["public"]["Enums"]["draw_status"]
        }
        Update: {
          created_at?: string
          draw_logic?: Database["public"]["Enums"]["draw_logic"]
          drawn_numbers?: number[] | null
          id?: string
          jackpot_carry_forward?: number
          month_year?: string
          prize_pool_total?: number
          status?: Database["public"]["Enums"]["draw_status"]
        }
        Relationships: []
      }
      golf_scores: {
        Row: {
          created_at: string
          date: string
          id: string
          score: number
          user_id: string
        }
        Insert: {
          created_at?: string
          date: string
          id?: string
          score: number
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          score?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          charity_id: string | null
          charity_percentage: number
          created_at: string
          email: string
          full_name: string
          id: string
          subscription_plan:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_renewal_date: string | null
          subscription_status: Database["public"]["Enums"]["subscription_status"]
        }
        Insert: {
          charity_id?: string | null
          charity_percentage?: number
          created_at?: string
          email: string
          full_name: string
          id: string
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_renewal_date?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
        }
        Update: {
          charity_id?: string | null
          charity_percentage?: number
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_renewal_date?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
        }
        Relationships: [
          {
            foreignKeyName: "profiles_charity_id_fkey"
            columns: ["charity_id"]
            isOneToOne: false
            referencedRelation: "charities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "subscriber" | "admin"
      draw_logic: "random" | "algorithmic"
      draw_status: "draft" | "simulated" | "published"
      payment_status: "pending" | "verified" | "paid"
      subscription_plan: "monthly" | "yearly"
      subscription_status: "active" | "inactive" | "cancelled" | "lapsed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["subscriber", "admin"],
      draw_logic: ["random", "algorithmic"],
      draw_status: ["draft", "simulated", "published"],
      payment_status: ["pending", "verified", "paid"],
      subscription_plan: ["monthly", "yearly"],
      subscription_status: ["active", "inactive", "cancelled", "lapsed"],
    },
  },
} as const
