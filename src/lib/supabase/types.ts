export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      site_settings: {
        Row: {
          id: string;
          template_id: string;
          site_title: string;
          site_description: string;
          locale: 'ar';
          direction: 'rtl';
          groom_name_ar: string;
          groom_name_en: string;
          bride_name_ar: string;
          bride_name_en: string;
          story_start_date: string;
          love_gate_question: string;
          love_gate_accept_label: string;
          love_gate_decline_label: string;
          love_gate_hints: string[];
          password_gate_eyebrow: string;
          password_gate_title: string;
          password_gate_subtitle: string;
          password_gate_placeholder: string;
          password_gate_submit_label: string;
          password_gate_error_message: string;
          password_hash: string | null;
          owner_password_hash: string | null;
          e2ee_enabled: boolean;
          kdf_salt: string | null;
          wrapped_dek_owner: string | null;
          wrapped_dek_visitor: string | null;
          encrypted_payload: string | null;
          romantic_intro_eyebrow: string;
          romantic_intro_title: string;
          romantic_intro_paragraphs: string[];
          romantic_intro_cta_label: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['site_settings']['Row']>;
        Update: Partial<Database['public']['Tables']['site_settings']['Row']>;
        Relationships: [];
      };
      website_sections: {
        Row: {
          id: string;
          section_key: string;
          section_type: string;
          enabled: boolean;
          sort_order: number;
          content: Json;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['website_sections']['Row']>;
        Update: Partial<Database['public']['Tables']['website_sections']['Row']>;
        Relationships: [];
      };
      memories: {
        Row: {
          id: string;
          sort_order: number;
          memory_number: string | null;
          title: string | null;
          date_label: string | null;
          note: string | null;
          romantic_message: string | null;
          image_path: string | null;
          image_alt: string | null;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['memories']['Row']>;
        Update: Partial<Database['public']['Tables']['memories']['Row']>;
        Relationships: [];
      };
      audio_messages: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          storage_path: string | null;
          mime_type: string | null;
          file_size_bytes: number | null;
          duration_seconds: number | null;
          is_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['audio_messages']['Row']>;
        Update: Partial<Database['public']['Tables']['audio_messages']['Row']>;
        Relationships: [];
      };
    };
    Views: {
      public_site_settings: {
        Row: Omit<
          Database['public']['Tables']['site_settings']['Row'],
          | 'password_hash'
          | 'owner_password_hash'
          | 'wrapped_dek_owner'
          | 'wrapped_dek_visitor'
          | 'encrypted_payload'
        > & {
          owner_password_configured: boolean;
        };
        Relationships: [];
      };
    };
    Functions: {
      verify_site_password: {
        Args: { attempt: string; target_site_id?: string };
        Returns: boolean;
      };
      verify_owner_password: {
        Args: { attempt: string; target_site_id?: string };
        Returns: boolean;
      };
      set_site_password: {
        Args: { new_password: string; target_site_id?: string };
        Returns: undefined;
      };
      set_owner_password: {
        Args: { new_password: string; target_site_id?: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
