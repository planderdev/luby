export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      email_suppressions: {
        Row: {
          email: string
          origin: string
          resend_id: string | null
          suppressed_at: string | null
          synced_at: string
        }
        Insert: {
          email: string
          origin: string
          resend_id?: string | null
          suppressed_at?: string | null
          synced_at?: string
        }
        Update: {
          email?: string
          origin?: string
          resend_id?: string | null
          suppressed_at?: string | null
          synced_at?: string
        }
        Relationships: []
      }
      app_secrets: {
        Row: {
          expires_at: string | null
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          expires_at?: string | null
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          expires_at?: string | null
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          cache_read_tokens: number
          cache_write_tokens: number
          campaign_id: string | null
          cost_usd: number
          created_at: string
          duration_ms: number
          error: string | null
          feature: string
          id: string
          input_tokens: number
          model: string
          ok: boolean
          output_tokens: number
          user_id: string | null
        }
        Insert: {
          cache_read_tokens?: number
          cache_write_tokens?: number
          campaign_id?: string | null
          cost_usd?: number
          created_at?: string
          duration_ms?: number
          error?: string | null
          feature: string
          id?: string
          input_tokens?: number
          model: string
          ok?: boolean
          output_tokens?: number
          user_id?: string | null
        }
        Update: {
          cache_read_tokens?: number
          cache_write_tokens?: number
          campaign_id?: string | null
          cost_usd?: number
          created_at?: string
          duration_ms?: number
          error?: string | null
          feature?: string
          id?: string
          input_tokens?: number
          model?: string
          ok?: boolean
          output_tokens?: number
          user_id?: string | null
        }
        Relationships: []
      }
      advertisers: {
        Row: {
          business_address: string | null
          business_number: string | null
          business_type: Database["public"]["Enums"]["business_type"] | null
          advertiser_kind: Database["public"]["Enums"]["advertiser_kind"]
          category_id: string | null
          company_name: string
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          profile_id: string
          representative_name: string | null
          tax_email: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          business_address?: string | null
          business_number?: string | null
          business_type?: Database["public"]["Enums"]["business_type"] | null
          advertiser_kind?: Database["public"]["Enums"]["advertiser_kind"]
          category_id?: string | null
          company_name: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          profile_id: string
          representative_name?: string | null
          tax_email?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          business_address?: string | null
          business_number?: string | null
          business_type?: Database["public"]["Enums"]["business_type"] | null
          advertiser_kind?: Database["public"]["Enums"]["advertiser_kind"]
          category_id?: string | null
          company_name?: string
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          profile_id?: string
          representative_name?: string | null
          tax_email?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "advertisers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          ai_fit: Json | null
          ai_fit_at: string | null
          campaign_id: string
          created_at: string
          id: string
          influencer_id: string
          message: string | null
          selected_at: string | null
          selected_by: string | null
          status: Database["public"]["Enums"]["application_status"]
          updated_at: string
        }
        Insert: {
          ai_fit?: Json | null
          ai_fit_at?: string | null
          campaign_id: string
          created_at?: string
          id?: string
          influencer_id: string
          message?: string | null
          selected_at?: string | null
          selected_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Update: {
          ai_fit?: Json | null
          ai_fit_at?: string | null
          campaign_id?: string
          created_at?: string
          id?: string
          influencer_id?: string
          message?: string | null
          selected_at?: string | null
          selected_by?: string | null
          status?: Database["public"]["Enums"]["application_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_influencer_id_fkey"
            columns: ["influencer_id"]
            isOneToOne: false
            referencedRelation: "influencers"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "applications_selected_by_fkey"
            columns: ["selected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_channels: {
        Row: {
          campaign_id: string
          channel_type_id: string
        }
        Insert: {
          campaign_id: string
          channel_type_id: string
        }
        Update: {
          campaign_id?: string
          channel_type_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_channels_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_channels_channel_type_id_fkey"
            columns: ["channel_type_id"]
            isOneToOne: false
            referencedRelation: "channel_types"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_translations: {
        Row: {
          business_name: string
          campaign_id: string
          created_at: string
          guide: Json | null
          industry_brief: string | null
          keywords: string[]
          locale: string
          missions: Json
          model: string | null
          offerings: Json
          source_hash: string
          title: string
          updated_at: string
        }
        Insert: {
          business_name: string
          campaign_id: string
          created_at?: string
          guide?: Json | null
          industry_brief?: string | null
          keywords?: string[]
          locale: string
          missions?: Json
          model?: string | null
          offerings?: Json
          source_hash: string
          title: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          campaign_id?: string
          created_at?: string
          guide?: Json | null
          industry_brief?: string | null
          keywords?: string[]
          locale?: string
          missions?: Json
          model?: string | null
          offerings?: Json
          source_hash?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_external_results: {
        Row: {
          campaign_id: string
          created_at: string
          creator_url: string
          followers: number | null
          id: string
          likes: number | null
          note: string | null
          post_url: string | null
          seq: number
          source: string
          updated_at: string
          visited_at: string | null
        }
        Insert: {
          campaign_id: string
          created_at?: string
          creator_url: string
          followers?: number | null
          id?: string
          likes?: number | null
          note?: string | null
          post_url?: string | null
          seq: number
          source?: string
          updated_at?: string
          visited_at?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string
          creator_url?: string
          followers?: number | null
          id?: string
          likes?: number | null
          note?: string | null
          post_url?: string | null
          seq?: number
          source?: string
          updated_at?: string
          visited_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_external_results_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_keywords: {
        Row: {
          campaign_id: string
          id: string
          keyword: string
        }
        Insert: {
          campaign_id: string
          id?: string
          keyword: string
        }
        Update: {
          campaign_id?: string
          id?: string
          keyword?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_keywords_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_missions: {
        Row: {
          campaign_id: string
          channel_type_id: string
          description: string
          id: string
          required: boolean
        }
        Insert: {
          campaign_id: string
          channel_type_id: string
          description: string
          id?: string
          required?: boolean
        }
        Update: {
          campaign_id?: string
          channel_type_id?: string
          description?: string
          id?: string
          required?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campaign_missions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_missions_channel_type_id_fkey"
            columns: ["channel_type_id"]
            isOneToOne: false
            referencedRelation: "channel_types"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_offerings: {
        Row: {
          campaign_id: string
          description: string | null
          estimated_value: number | null
          id: string
          title: string
        }
        Insert: {
          campaign_id: string
          description?: string | null
          estimated_value?: number | null
          id?: string
          title: string
        }
        Update: {
          campaign_id?: string
          description?: string | null
          estimated_value?: number | null
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_offerings_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_schedules: {
        Row: {
          campaign_id: string
          day_of_week: number | null
          end_time: string | null
          id: string
          start_time: string | null
        }
        Insert: {
          campaign_id: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          start_time?: string | null
        }
        Update: {
          campaign_id?: string
          day_of_week?: number | null
          end_time?: string | null
          id?: string
          start_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_schedules_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          advertiser_id: string
          ai_precheck: Json | null
          ai_prechecked_at: string | null
          always_open: boolean
          approved_at: string | null
          approved_by: string | null
          business_name: string
          category_id: string
          contact_phone: string | null
          created_at: string
          experience_end: string | null
          experience_start: string | null
          guide: Json | null
          id: string
          industry_brief: string | null
          point_amount: number
          promotion_type_id: string
          recruit_count: number
          recruit_end: string
          recruit_start: string
          report_summary: Json | null
          report_summary_at: string | null
          report_token: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          review_round: number
          region_id: string
          same_day_reservation: boolean
          status: Database["public"]["Enums"]["campaign_status"]
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          advertiser_id: string
          ai_precheck?: Json | null
          ai_prechecked_at?: string | null
          always_open?: boolean
          approved_at?: string | null
          approved_by?: string | null
          business_name: string
          category_id: string
          contact_phone?: string | null
          created_at?: string
          experience_end?: string | null
          experience_start?: string | null
          guide?: Json | null
          id?: string
          industry_brief?: string | null
          point_amount?: number
          promotion_type_id: string
          recruit_count?: number
          recruit_end: string
          recruit_start: string
          report_summary?: Json | null
          report_summary_at?: string | null
          report_token?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          review_round?: number
          region_id: string
          same_day_reservation?: boolean
          status?: Database["public"]["Enums"]["campaign_status"]
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          advertiser_id?: string
          ai_precheck?: Json | null
          ai_prechecked_at?: string | null
          always_open?: boolean
          approved_at?: string | null
          approved_by?: string | null
          business_name?: string
          category_id?: string
          contact_phone?: string | null
          created_at?: string
          experience_end?: string | null
          experience_start?: string | null
          guide?: Json | null
          id?: string
          industry_brief?: string | null
          point_amount?: number
          promotion_type_id?: string
          recruit_count?: number
          recruit_end?: string
          recruit_start?: string
          report_summary?: Json | null
          report_summary_at?: string | null
          report_token?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          review_round?: number
          region_id?: string
          same_day_reservation?: boolean
          status?: Database["public"]["Enums"]["campaign_status"]
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_advertiser_id_fkey"
            columns: ["advertiser_id"]
            isOneToOne: false
            referencedRelation: "advertisers"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "campaigns_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_promotion_type_id_fkey"
            columns: ["promotion_type_id"]
            isOneToOne: false
            referencedRelation: "promotion_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          active: boolean
          emoji: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          emoji?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          emoji?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      channel_types: {
        Row: {
          active: boolean
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      influencer_channels: {
        Row: {
          channel_type_id: string
          created_at: string
          followers: number
          handle: string | null
          id: string
          influencer_id: string
          updated_at: string
          url: string
          verified: boolean
          verify_status: string
          verify_method: string | null
          verify_code: string | null
          verify_requested_at: string | null
          verified_at: string | null
          verified_by: string | null
          verify_note: string | null
          proof_path: string | null
          stats_source: string
          stats: Json | null
          stats_updated_at: string | null
          external_id: string | null
        }
        Insert: {
          channel_type_id: string
          created_at?: string
          followers?: number
          handle?: string | null
          id?: string
          influencer_id: string
          updated_at?: string
          url: string
          verified?: boolean
          verify_status?: string
          verify_method?: string | null
          verify_code?: string | null
          verify_requested_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
          verify_note?: string | null
          proof_path?: string | null
          stats_source?: string
          stats?: Json | null
          stats_updated_at?: string | null
          external_id?: string | null
        }
        Update: {
          channel_type_id?: string
          created_at?: string
          followers?: number
          handle?: string | null
          id?: string
          influencer_id?: string
          updated_at?: string
          url?: string
          verified?: boolean
          verify_status?: string
          verify_method?: string | null
          verify_code?: string | null
          verify_requested_at?: string | null
          verified_at?: string | null
          verified_by?: string | null
          verify_note?: string | null
          proof_path?: string | null
          stats_source?: string
          stats?: Json | null
          stats_updated_at?: string | null
          external_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "influencer_channels_channel_type_id_fkey"
            columns: ["channel_type_id"]
            isOneToOne: false
            referencedRelation: "channel_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "influencer_channels_influencer_id_fkey"
            columns: ["influencer_id"]
            isOneToOne: false
            referencedRelation: "influencers"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      influencers: {
        Row: {
          bio: string | null
          birth_year: number | null
          created_at: string
          gender: string | null
          profile_id: string
          public_profile: boolean
          region_id: string | null
          total_points: number
          updated_at: string
        }
        Insert: {
          bio?: string | null
          public_profile?: boolean
          birth_year?: number | null
          created_at?: string
          gender?: string | null
          profile_id: string
          region_id?: string | null
          total_points?: number
          updated_at?: string
        }
        Update: {
          bio?: string | null
          public_profile?: boolean
          birth_year?: number | null
          created_at?: string
          gender?: string | null
          profile_id?: string
          region_id?: string | null
          total_points?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "influencers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "influencers_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "regions"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_invitations: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          influencer_id: string
          invited_by: string
          message: string | null
          responded_at: string | null
          status: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          influencer_id: string
          invited_by: string
          message?: string | null
          responded_at?: string | null
          status?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          influencer_id?: string
          invited_by?: string
          message?: string | null
          responded_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_invitations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_invitations_influencer_id_fkey"
            columns: ["influencer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      influencer_categories: {
        Row: {
          category_id: string
          influencer_id: string
        }
        Insert: {
          category_id: string
          influencer_id: string
        }
        Update: {
          category_id?: string
          influencer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "influencer_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "influencer_categories_influencer_id_fkey"
            columns: ["influencer_id"]
            isOneToOne: false
            referencedRelation: "influencers"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      member_notes: {
        Row: { id: string; profile_id: string; author_id: string | null; body: string; pinned: boolean; created_at: string; updated_at: string }
        Insert: { id?: string; profile_id: string; author_id?: string | null; body: string; pinned?: boolean; created_at?: string; updated_at?: string }
        Update: { id?: string; profile_id?: string; author_id?: string | null; body?: string; pinned?: boolean; created_at?: string; updated_at?: string }
        Relationships: []
      }
      messages: {
        Row: {
          application_id: string
          body: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          application_id: string
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          application_id?: string
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      operator_audit_log: {
        Row: { id: number; actor_id: string | null; action: string; target_type: string; target_id: string | null; target_label: string | null; meta: Json; created_at: string }
        Insert: { id?: number; actor_id?: string | null; action: string; target_type: string; target_id?: string | null; target_label?: string | null; meta?: Json; created_at?: string }
        Update: { id?: number; actor_id?: string | null; action?: string; target_type?: string; target_id?: string | null; target_label?: string | null; meta?: Json; created_at?: string }
        Relationships: []
      }
      billing_methods: {
        Row: {
          activated_at: string | null
          advertiser_id: string
          billing_key: string | null
          card_company: string | null
          card_number: string | null
          card_type: string | null
          created_at: string
          customer_key: string
          id: string
          owner_type: string | null
          removed_at: string | null
          status: string
        }
        Insert: {
          activated_at?: string | null
          advertiser_id: string
          billing_key?: string | null
          card_company?: string | null
          card_number?: string | null
          card_type?: string | null
          created_at?: string
          customer_key: string
          id?: string
          owner_type?: string | null
          removed_at?: string | null
          status?: string
        }
        Update: {
          activated_at?: string | null
          advertiser_id?: string
          billing_key?: string | null
          card_company?: string | null
          card_number?: string | null
          card_type?: string | null
          created_at?: string
          customer_key?: string
          id?: string
          owner_type?: string | null
          removed_at?: string | null
          status?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          id: string
          advertiser_id: string
          billing_method_id: string | null
          kind: string
          cancelled_at: string | null
          cancel_reason: string | null
          plan_id: string
          order_id: string
          order_name: string
          payment_key: string | null
          tax_invoice_requested_at: string | null
          tax_invoice_issued_at: string | null
          tax_invoice_note: string | null
          amount: number
          currency: string
          status: string
          method: string | null
          fail_reason: string | null
          approved_at: string | null
          raw: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          advertiser_id: string
          billing_method_id?: string | null
          kind?: string
          cancelled_at?: string | null
          cancel_reason?: string | null
          plan_id: string
          order_id: string
          order_name: string
          payment_key?: string | null
          tax_invoice_requested_at?: string | null
          tax_invoice_issued_at?: string | null
          tax_invoice_note?: string | null
          amount: number
          currency?: string
          status?: string
          method?: string | null
          fail_reason?: string | null
          approved_at?: string | null
          raw?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          advertiser_id?: string
          billing_method_id?: string | null
          kind?: string
          cancelled_at?: string | null
          cancel_reason?: string | null
          plan_id?: string
          order_id?: string
          order_name?: string
          payment_key?: string | null
          tax_invoice_requested_at?: string | null
          tax_invoice_issued_at?: string | null
          tax_invoice_note?: string | null
          amount?: number
          currency?: string
          status?: string
          method?: string | null
          fail_reason?: string | null
          approved_at?: string | null
          raw?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_advertiser_id_fkey"
            columns: ["advertiser_id"]
            isOneToOne: false
            referencedRelation: "advertisers"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "payments_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          applicant_view_limit: number | null
          campaign_limit: number | null
          created_at: string
          features: Json
          id: string
          monthly_price: number
          list_price: number | null
          one_time_amount: number | null
          subscription_amount: number | null
          name: string
          tier: Database["public"]["Enums"]["plan_tier"]
        }
        Insert: {
          applicant_view_limit?: number | null
          campaign_limit?: number | null
          created_at?: string
          features?: Json
          id?: string
          monthly_price?: number
          list_price?: number | null
          one_time_amount?: number | null
          subscription_amount?: number | null
          name: string
          tier: Database["public"]["Enums"]["plan_tier"]
        }
        Update: {
          applicant_view_limit?: number | null
          campaign_limit?: number | null
          created_at?: string
          features?: Json
          id?: string
          monthly_price?: number
          list_price?: number | null
          one_time_amount?: number | null
          subscription_amount?: number | null
          name?: string
          tier?: Database["public"]["Enums"]["plan_tier"]
        }
        Relationships: []
      }
      point_withdrawals: {
        Row: {
          account_holder: string
          account_number: string
          amount: number
          bank_name: string
          created_at: string
          id: string
          influencer_id: string
          processed_at: string | null
          processed_by: string | null
          reject_reason: string | null
          requested_at: string
          status: string
          updated_at: string
        }
        Insert: {
          account_holder: string
          account_number: string
          amount: number
          bank_name: string
          created_at?: string
          id?: string
          influencer_id: string
          processed_at?: string | null
          processed_by?: string | null
          reject_reason?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          account_holder?: string
          account_number?: string
          amount?: number
          bank_name?: string
          created_at?: string
          id?: string
          influencer_id?: string
          processed_at?: string | null
          processed_by?: string | null
          reject_reason?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "point_withdrawals_influencer_id_fkey"
            columns: ["influencer_id"]
            isOneToOne: false
            referencedRelation: "influencers"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      profiles: {
        Row: {
          is_demo: boolean
          is_super_operator: boolean
          approved: boolean
          approved_at: string | null
          approved_by: string | null
          avatar_url: string | null
          email_prefs: Json
          onboarding_done: boolean
          operator_tags: string[]
          referred_by: string | null
          signup_source: Json | null
          locale: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          is_demo?: boolean
          is_super_operator?: boolean
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          avatar_url?: string | null
          email_prefs?: Json
          onboarding_done?: boolean
          operator_tags?: string[]
          referred_by?: string | null
          signup_source?: Json | null
          locale?: string | null
          created_at?: string
          email: string
          id: string
          name: string
          phone?: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          is_demo?: boolean
          is_super_operator?: boolean
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          avatar_url?: string | null
          email_prefs?: Json
          onboarding_done?: boolean
          operator_tags?: string[]
          referred_by?: string | null
          signup_source?: Json | null
          locale?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      promotion_types: {
        Row: {
          active: boolean
          description: string | null
          id: string
          name: string
          required_fields: string[]
          slug: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          description?: string | null
          id?: string
          name: string
          required_fields?: string[]
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          description?: string | null
          id?: string
          name?: string
          required_fields?: string[]
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      referral_rewards: {
        Row: { id: string; referrer_id: string; referred_id: string; points: number; campaign_id: string | null; created_at: string }
        Insert: { id?: string; referrer_id: string; referred_id: string; points: number; campaign_id?: string | null; created_at?: string }
        Update: { id?: string; referrer_id?: string; referred_id?: string; points?: number; campaign_id?: string | null; created_at?: string }
        Relationships: []
      }
      regions: {
        Row: {
          active: boolean
          code: string
          currency: string
          flag: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          code: string
          currency?: string
          flag: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          code?: string
          currency?: string
          flag?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      submissions: {
        Row: {
          ai_review: Json | null
          ai_reviewed_at: string | null
          application_id: string
          content_url: string
          created_at: string
          feedback: string | null
          id: string
          note: string | null
          reviewed_at: string | null
          status: string
          submitted_at: string
          updated_at: string
        }
        Insert: {
          ai_review?: Json | null
          ai_reviewed_at?: string | null
          application_id: string
          content_url: string
          created_at?: string
          feedback?: string | null
          id?: string
          note?: string | null
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          ai_review?: Json | null
          ai_reviewed_at?: string | null
          application_id?: string
          content_url?: string
          created_at?: string
          feedback?: string | null
          id?: string
          note?: string | null
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          failed_count: number
          id: string
          last_seen_at: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          failed_count?: number
          id?: string
          last_seen_at?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          failed_count?: number
          id?: string
          last_seen_at?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notice_popups: {
        Row: {
          id: string
          title: string
          image_url: string
          link_url: string | null
          starts_at: string
          ends_at: string | null
          active: boolean
          sort_order: number
          created_at: string
          created_by: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          image_url: string
          link_url?: string | null
          starts_at?: string
          ends_at?: string | null
          active?: boolean
          sort_order?: number
          created_at?: string
          created_by?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          image_url?: string
          link_url?: string | null
          starts_at?: string
          ends_at?: string | null
          active?: boolean
          sort_order?: number
          created_at?: string
          created_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      review_report_months: {
        Row: {
          ad_spend: number | null
          bookings: number | null
          channel: string
          created_at: string
          id: string
          month: string
          report_id: string
          store_clicks: number | null
          updated_at: string
          visits: number | null
        }
        Insert: {
          ad_spend?: number | null
          bookings?: number | null
          channel?: string
          created_at?: string
          id?: string
          month: string
          report_id: string
          store_clicks?: number | null
          updated_at?: string
          visits?: number | null
        }
        Update: {
          ad_spend?: number | null
          bookings?: number | null
          channel?: string
          created_at?: string
          id?: string
          month?: string
          report_id?: string
          store_clicks?: number | null
          updated_at?: string
          visits?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "review_report_months_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "review_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      review_report_proofs: {
        Row: {
          bytes: number | null
          caption: string
          channel: string
          created_at: string
          created_by: string | null
          height: number | null
          id: string
          month: string | null
          path: string
          report_id: string
          updated_at: string
          width: number | null
        }
        Insert: {
          bytes?: number | null
          caption?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          month?: string | null
          path: string
          report_id: string
          updated_at?: string
          width?: number | null
        }
        Update: {
          bytes?: number | null
          caption?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          month?: string | null
          path?: string
          report_id?: string
          updated_at?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "review_report_proofs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "review_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      review_report_rows: {
        Row: {
          channel: string
          comments: number | null
          country: string | null
          created_at: string
          creator_name: string | null
          creator_url: string | null
          followers: number | null
          id: string
          impressions: number | null
          likes: number | null
          note: string | null
          post_url: string
          posted_at: string | null
          report_id: string
          saves: number | null
          seq: number
          shares: number | null
          views: number | null
        }
        Insert: {
          channel?: string
          comments?: number | null
          country?: string | null
          created_at?: string
          creator_name?: string | null
          creator_url?: string | null
          followers?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          note?: string | null
          post_url: string
          posted_at?: string | null
          report_id: string
          saves?: number | null
          seq: number
          shares?: number | null
          views?: number | null
        }
        Update: {
          channel?: string
          comments?: number | null
          country?: string | null
          created_at?: string
          creator_name?: string | null
          creator_url?: string | null
          followers?: number | null
          id?: string
          impressions?: number | null
          likes?: number | null
          note?: string | null
          post_url?: string
          posted_at?: string | null
          report_id?: string
          saves?: number | null
          seq?: number
          shares?: number | null
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "review_report_rows_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "review_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      review_reports: {
        Row: {
          ad_spend: number | null
          bookings: number | null
          business_name: string
          campaign_id: string | null
          created_at: string
          id: string
          is_public: boolean
          memo: string | null
          owner_id: string
          period_end: string | null
          period_start: string | null
          recruit_count: number | null
          store_clicks: number | null
          title: string
          token: string
          updated_at: string
        }
        Insert: {
          ad_spend?: number | null
          bookings?: number | null
          business_name?: string
          campaign_id?: string | null
          created_at?: string
          id?: string
          is_public?: boolean
          memo?: string | null
          owner_id: string
          period_end?: string | null
          period_start?: string | null
          recruit_count?: number | null
          store_clicks?: number | null
          title: string
          token?: string
          updated_at?: string
        }
        Update: {
          ad_spend?: number | null
          bookings?: number | null
          business_name?: string
          campaign_id?: string | null
          created_at?: string
          id?: string
          is_public?: boolean
          memo?: string | null
          owner_id?: string
          period_end?: string | null
          period_start?: string | null
          recruit_count?: number | null
          store_clicks?: number | null
          title?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_reports_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_reports_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seeding_accounts: {
        Row: {
          board_id: string
          call_name: string
          care: string
          category: string
          checks: Json
          contact: string
          created_at: string
          fee: string
          followers: number | null
          handle: string
          hold: string | null
          id: string
          is_paid: boolean
          link_url: string
          memo: string
          name: string
          next_contact: string | null
          offer_text: string
          post_date: string | null
          post_url: string
          price: string
          sent: Json
          ship_date: string | null
          step: number
          tracking: string
          updated_at: string
        }
        Insert: {
          board_id: string
          call_name?: string
          care?: string
          category?: string
          checks?: Json
          contact?: string
          created_at?: string
          fee?: string
          followers?: number | null
          handle: string
          hold?: string | null
          id?: string
          is_paid?: boolean
          link_url?: string
          memo?: string
          name: string
          next_contact?: string | null
          offer_text?: string
          post_date?: string | null
          post_url?: string
          price?: string
          sent?: Json
          ship_date?: string | null
          step?: number
          tracking?: string
          updated_at?: string
        }
        Update: {
          board_id?: string
          call_name?: string
          care?: string
          category?: string
          checks?: Json
          contact?: string
          created_at?: string
          fee?: string
          followers?: number | null
          handle?: string
          hold?: string | null
          id?: string
          is_paid?: boolean
          link_url?: string
          memo?: string
          name?: string
          next_contact?: string | null
          offer_text?: string
          post_date?: string | null
          post_url?: string
          price?: string
          sent?: Json
          ship_date?: string | null
          step?: number
          tracking?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seeding_accounts_board_id_fkey"
            columns: ["board_id"]
            isOneToOne: false
            referencedRelation: "seeding_boards"
            referencedColumns: ["id"]
          },
        ]
      }
      seeding_boards: {
        Row: {
          business_name: string
          common: Json
          copies: Json
          created_at: string
          id: string
          is_public: boolean
          owner_id: string | null
          templates: Json
          title: string
          token: string
          updated_at: string
        }
        Insert: {
          business_name?: string
          common?: Json
          copies?: Json
          created_at?: string
          id?: string
          is_public?: boolean
          owner_id?: string | null
          templates?: Json
          title: string
          token?: string
          updated_at?: string
        }
        Update: {
          business_name?: string
          common?: Json
          copies?: Json
          created_at?: string
          id?: string
          is_public?: boolean
          owner_id?: string | null
          templates?: Json
          title?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seeding_boards_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      server_errors: {
        Row: {
          created_at: string
          digest: string | null
          fingerprint: string | null
          id: string
          message: string
          method: string | null
          path: string | null
          route_type: string | null
          source: string
          stack: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          digest?: string | null
          id?: string
          message: string
          method?: string | null
          path?: string | null
          route_type?: string | null
          source?: string
          stack?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          digest?: string | null
          id?: string
          message?: string
          method?: string | null
          path?: string | null
          route_type?: string | null
          source?: string
          stack?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          advertiser_id: string
          auto_renew: boolean
          grace_until: string | null
          renew_attempts: number
          renew_last_attempt_at: string | null
          renew_last_error: string | null
          created_at: string
          expires_at: string | null
          id: string
          plan_id: string
          started_at: string
          status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
        }
        Insert: {
          advertiser_id: string
          auto_renew?: boolean
          grace_until?: string | null
          renew_attempts?: number
          renew_last_attempt_at?: string | null
          renew_last_error?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id: string
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Update: {
          advertiser_id?: string
          auto_renew?: boolean
          grace_until?: string | null
          renew_attempts?: number
          renew_last_attempt_at?: string | null
          renew_last_error?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string
          started_at?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_advertiser_id_fkey"
            columns: ["advertiser_id"]
            isOneToOne: true
            referencedRelation: "advertisers"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_submission: {
        Args: { p_submission_id: string }
        Returns: undefined
      }
      process_point_withdrawal: {
        Args: {
          p_approve: boolean
          p_reject_reason?: string
          p_withdrawal_id: string
        }
        Returns: undefined
      }
      request_point_withdrawal: {
        Args: {
          p_account_holder: string
          p_account_number: string
          p_amount: number
          p_bank_name: string
        }
        Returns: string
      }
      is_advertiser_owner: {
        Args: { advertiser_uuid: string }
        Returns: boolean
      }
      is_operator: { Args: never; Returns: boolean }
      complete_onboarding: {
        Args: { p_role: string; p_name?: string | null; p_company_name?: string | null; p_business_number?: string | null; p_advertiser_kind?: string; p_region_id?: string | null; p_referred_by?: string | null }
        Returns: Json
      }
      get_my_point_ledger: {
        Args: { p_limit?: number }
        Returns: { occurred_at: string; kind: string; title: string; detail: string; amount: number; ref_id: string | null; link: string | null }[]
      }
      get_my_referral_stats: {
        Args: Record<string, never>
        Returns: Json
      }
      get_public_creator: {
        Args: { p_id: string }
        Returns: Json
      }
      list_public_creator_ids: {
        Args: { p_limit?: number }
        Returns: { id: string; updated_at: string }[]
      }
      server_error_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      operator_feature_stats: {
        Args: Record<string, never>
        Returns: Json
      }
      ai_monthly_usage: {
        Args: { p_user: string }
        Returns: number | null
      }
      ai_usage_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      build_campaign_report: {
        Args: { p_campaign_id: string }
        Returns: Json
      }
      campaign_view_stats: {
        Args: { p_campaign: string }
        Returns: Json
      }
      list_related_public_campaigns: {
        Args: { p_id: string; p_limit?: number }
        Returns: Json
      }
      operator_category_benchmarks: {
        Args: { p_days?: number }
        Returns: {
          category_id: string; category_name: string; category_emoji: string | null; campaigns: number; open_now: number;
          points_median: number | null; points_p25: number | null; points_p75: number | null; recruit_median: number | null;
          ratio_avg: number | null; fill_rate: number | null; approval_rate: number | null; page_views: number; applied: number;
        }[]
      }
      category_benchmark: {
        Args: { p_category?: string }
        Returns: Json
      }
      advertiser_overview_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      campaign_fit_hint: {
        Args: { p_campaign: string }
        Returns: Json
      }
      creator_view_stats: {
        Args: { p_creator: string }
        Returns: Json
      }
      record_creator_view: {
        Args: { p_creator: string; p_source: string; p_lang: string; p_hash: string }
        Returns: boolean
      }
      record_doc_view: {
        Args: { p_path: string; p_lang: string; p_hash: string }
        Returns: boolean
      }
      operator_never_signed_in: {
        Args: { p_ids?: string[] | null }
        Returns: { id: string; created_at: string; invited_at: string | null }[]
      }
      /** 데모 광고주(profiles.is_demo) id 목록 — 실계정 목록에서 데모 캠페인 필터용 */
      demo_advertiser_ids: {
        Args: Record<string, never>
        Returns: string[]
      }
      /** 초대만 되고 한 번도 로그인하지 않은 실계정 수 (데모 제외, 운영자 외에는 0) */
      operator_dormant_count: {
        Args: Record<string, never>
        Returns: number
      }
      operator_bounced_ids: {
        Args: { p_ids?: string[] | null }
        Returns: string[]
      }
      request_suppression_sync: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      operator_unconfirmed_ids: {
        Args: { p_ids?: string[] | null }
        Returns: string[]
      }
      send_confirm_email_reminders: {
        Args: { p_dry_run?: boolean }
        Returns: { rule: string; targets: number }[]
      }
      pending_creator_counts: {
        Args: Record<string, never>
        Returns: { reviewable: number; no_channel: number; unconfirmed: number }[]
      }
      operator_waiting_applications: {
        Args: { p_min_days?: number }
        Returns: {
          campaign_id: string
          title: string
          status: string
          always_open: boolean
          advertiser_id: string
          advertiser_name: string | null
          advertiser_last_sign_in_at: string | null
          waiting: number
          oldest_wait_days: number
          oldest_applied_at: string
        }[]
      }
      operator_locale_funnel: {
        Args: { p_days?: number }
        Returns: Json
      }
      operator_open_campaign_nudge_preview: {
        Args: Record<string, never>
        Returns: { targets: number; sample_names: string[] | null; sample_body: string | null }[]
      }
      send_open_campaign_nudges: {
        Args: { p_dry_run?: boolean; p_cooldown_days?: number }
        Returns: { rule: string; targets: number }[]
      }
      is_demo_email: {
        Args: { p_email: string }
        Returns: boolean
      }
      is_super_operator: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      record_payment_refund: {
        Args: {
          p_payment_id: string
          p_actor: string
          p_reason: string
          p_raw: Json | null
          p_downgrade?: boolean
        }
        Returns: Json
      }
      operator_set_plan: {
        Args: {
          p_advertiser: string
          p_tier: string
          p_expires_at: string | null
          p_reason: string
          p_notify?: boolean
        }
        Returns: Json
      }
      finalize_paid_payment: {
        Args: {
          p_payment_id: string
          p_payment_key: string
          p_method: string | null
          p_approved_at: string | null
          p_raw: Json
          p_days?: number
        }
        Returns: { transitioned: boolean; expires_at: string | null }[]
      }
      is_demo_account: {
        Args: { p_profile: string }
        Returns: boolean
      }
      popular_docs: {
        Args: { p_lang?: string; p_limit?: number }
        Returns: { path: string; views: number }[]
      }
      operator_doc_view_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      record_doc_search: {
        Args: { p_query: string; p_lang: string; p_results: number; p_clicked: string | null; p_hash: string }
        Returns: boolean
      }
      operator_doc_search_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      record_doc_feedback: {
        Args: { p_path: string; p_helpful: boolean; p_comment: string | null; p_user: string | null; p_hash: string }
        Returns: boolean
      }
      operator_doc_feedback_stats: {
        Args: { p_days?: number }
        Returns: Json
      }
      public_creator_landing_stats: {
        Args: Record<string, never>
        Returns: Json
      }
      campaign_applicant_counts: {
        Args: { p_ids: string[] }
        Returns: { campaign_id: string; applied: number }[]
      }
      campaign_view_counts: {
        Args: { p_ids: string[] }
        Returns: { campaign_id: string; views: number; uniques: number }[]
      }
      record_campaign_view: {
        Args: { p_campaign: string; p_source: string; p_lang: string; p_hash: string }
        Returns: boolean
      }
      get_campaign_report: {
        Args: { p_token: string }
        Returns: Json
      }
      get_review_report: {
        Args: { p_token: string }
        Returns: Json
      }
      get_review_report_proof: {
        Args: { p_id: string; p_token: string }
        Returns: string
      }
      get_seeding_status: {
        Args: { p_token: string }
        Returns: Json
      }
      get_public_campaign: {
        Args: { p_id: string }
        Returns: Json
      }
      list_public_campaigns: {
        Args: { p_limit?: number; p_offset?: number; p_channel?: string | null; p_region?: string | null; p_sort?: string }
        Returns: Json
      }
      list_public_campaign_ids: {
        Args: { p_limit?: number }
        Returns: { id: string; updated_at: string }[]
      }
      get_advertiser_portfolio: {
        Args: { p_profile_id: string }
        Returns: Json
      }
      operator_force_match: {
        Args: { p_campaign_id: string; p_influencer_ids: string[]; p_note?: string | null }
        Returns: Json
      }
      operator_review_scope: {
        Args: { p_campaign_id: string }
        Returns: string | null
      }
      operator_review_submission: {
        Args: { p_submission_id: string; p_decision: string; p_feedback?: string | null }
        Returns: Json
      }
      operator_search_creators_for_campaign: {
        Args: { p_campaign_id: string; p_query?: string | null; p_limit?: number }
        Returns: { id: string; name: string; email: string; avatar_url: string | null; region_name: string | null; total_followers: number; categories: string; current_status: string | null }[]
      }
      push_notification_self_safe: {
        Args: { p_user: string; p_type: string; p_title: string; p_body: string; p_link: string }
        Returns: undefined
      }
      get_operator_audit_log: {
        Args: { p_limit?: number; p_action?: string | null; p_actor?: string | null }
        Returns: { id: number; created_at: string; actor_id: string | null; actor_name: string | null; actor_email: string | null; action: string; target_type: string; target_id: string | null; target_label: string | null; meta: Json }[]
      }
      set_member_tags: {
        Args: { p_profile_id: string; p_tags: string[] }
        Returns: string[]
      }
      request_tax_invoice: {
        Args: { p_payment_id: string }
        Returns: undefined
      }
      mark_tax_invoice_issued: {
        Args: { p_payment_id: string; p_note?: string | null }
        Returns: undefined
      }
      operator_weekly_stats: {
        Args: { p_weeks?: number }
        Returns: {
          week_start: string
          new_advertisers: number
          new_influencers: number
          campaigns_opened: number
          applications: number
          submissions_approved: number
          points_paid: number
          payments_krw: number
          referred_signups: number
        }[]
      }
      get_creator_portfolio: {
        Args: { p_profile_id: string }
        Returns: Json
      }
      respond_campaign_invitation: {
        Args: { p_invitation_id: string; p_accept: boolean }
        Returns: undefined
      }
      set_my_categories: {
        Args: { p_category_ids: string[] }
        Returns: undefined
      }
      search_creators: {
        Args: {
          p_query?: string | null
          p_category_id?: string | null
          p_region_id?: string | null
          p_channel_type_id?: string | null
          p_min_followers?: number | null
          p_sort?: string
          p_limit?: number
          p_offset?: number
          p_public?: boolean | null
          p_verified?: boolean | null
        }
        Returns: {
          id: string
          name: string
          avatar_url: string | null
          bio: string | null
          region_flag: string | null
          region_name: string | null
          total_followers: number
          completed_count: number
          channels: Json
          categories: Json
          total_count: number
          public_profile: boolean
          verified_count: number
        }[]
      }
      send_channel_verify_nudges: {
        Args: { p_dry_run?: boolean; p_cooldown_days?: number }
        Returns: { targets: number; sample_names: string[] }[]
      }
      is_message_participant: {
        Args: { p_application_id: string }
        Returns: boolean
      }
      mark_notifications_read: {
        Args: { p_id?: string; p_link?: string; p_path?: string; p_type?: string }
        Returns: number
      }
      mark_thread_read: {
        Args: { p_application_id: string }
        Returns: undefined
      }
      request_submission_revision: {
        Args: { p_feedback: string; p_submission_id: string }
        Returns: undefined
      }
    }
    Enums: {
      application_status:
        | "pending"
        | "selected"
        | "rejected"
        | "cancelled"
        | "completed"
      business_type: "individual" | "corporation"
      advertiser_kind: "brand" | "agency"
      campaign_status:
        | "draft"
        | "pending_approval"
        | "open"
        | "closed"
        | "completed"
        | "rejected"
        | "cancelled"
      plan_tier: "free" | "business" | "enterprise"
      subscription_status: "active" | "cancelled" | "expired"
      user_role: "advertiser" | "influencer" | "operator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
