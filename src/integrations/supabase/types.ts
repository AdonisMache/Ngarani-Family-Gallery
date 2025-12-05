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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      event_members: {
        Row: {
          event_id: string
          id: string
          member_id: string
          role_in_event: string | null
        }
        Insert: {
          event_id: string
          id?: string
          member_id: string
          role_in_event?: string | null
        }
        Update: {
          event_id?: string
          id?: string
          member_id?: string
          role_in_event?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_members_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "family_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
        ]
      }
      family_events: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          event_date: string
          event_type: string
          id: string
          location: string | null
          media_urls: string[] | null
          significance: string | null
          title: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_date: string
          event_type: string
          id?: string
          location?: string | null
          media_urls?: string[] | null
          significance?: string | null
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          event_date?: string
          event_type?: string
          id?: string
          location?: string | null
          media_urls?: string[] | null
          significance?: string | null
          title?: string
        }
        Relationships: []
      }
      family_members: {
        Row: {
          achievements: string[] | null
          biography: string | null
          clan_house: string | null
          clan_roles: string[] | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          created_by: string | null
          date_of_birth: string | null
          date_of_death: string | null
          education: string | null
          full_name: string
          gender: string | null
          id: string
          life_status: Database["public"]["Enums"]["life_status"] | null
          nationality: string | null
          nickname: string | null
          occupation: string | null
          personal_notes: string | null
          place_of_birth: string | null
          place_of_death: string | null
          profile_image_url: string | null
          religion: string | null
          tribe_ethnicity: string | null
          updated_at: string
        }
        Insert: {
          achievements?: string[] | null
          biography?: string | null
          clan_house?: string | null
          clan_roles?: string[] | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          date_of_death?: string | null
          education?: string | null
          full_name: string
          gender?: string | null
          id?: string
          life_status?: Database["public"]["Enums"]["life_status"] | null
          nationality?: string | null
          nickname?: string | null
          occupation?: string | null
          personal_notes?: string | null
          place_of_birth?: string | null
          place_of_death?: string | null
          profile_image_url?: string | null
          religion?: string | null
          tribe_ethnicity?: string | null
          updated_at?: string
        }
        Update: {
          achievements?: string[] | null
          biography?: string | null
          clan_house?: string | null
          clan_roles?: string[] | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          date_of_death?: string | null
          education?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          life_status?: Database["public"]["Enums"]["life_status"] | null
          nationality?: string | null
          nickname?: string | null
          occupation?: string | null
          personal_notes?: string | null
          place_of_birth?: string | null
          place_of_death?: string | null
          profile_image_url?: string | null
          religion?: string | null
          tribe_ethnicity?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      family_relationships: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          member_id: string
          notes: string | null
          related_member_id: string
          relationship_type: string
          start_date: string | null
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          member_id: string
          notes?: string | null
          related_member_id: string
          relationship_type: string
          start_date?: string | null
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          member_id?: string
          notes?: string | null
          related_member_id?: string
          relationship_type?: string
          start_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "family_relationships_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_relationships_related_member_id_fkey"
            columns: ["related_member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
        ]
      }
      media_gallery: {
        Row: {
          album: string | null
          category: string | null
          created_at: string
          date_taken: string | null
          description: string | null
          file_url: string
          id: string
          location: string | null
          media_type: string
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          uploaded_by: string | null
        }
        Insert: {
          album?: string | null
          category?: string | null
          created_at?: string
          date_taken?: string | null
          description?: string | null
          file_url: string
          id?: string
          location?: string | null
          media_type: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          uploaded_by?: string | null
        }
        Update: {
          album?: string | null
          category?: string | null
          created_at?: string
          date_taken?: string | null
          description?: string | null
          file_url?: string
          id?: string
          location?: string | null
          media_type?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      media_members: {
        Row: {
          id: string
          media_id: string
          member_id: string
        }
        Insert: {
          id?: string
          media_id: string
          member_id: string
        }
        Update: {
          id?: string
          media_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_members_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_gallery"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "family_members"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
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
      app_role: "admin" | "editor" | "viewer" | "guest"
      life_status: "living" | "deceased" | "missing" | "unknown"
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
      app_role: ["admin", "editor", "viewer", "guest"],
      life_status: ["living", "deceased", "missing", "unknown"],
    },
  },
} as const
