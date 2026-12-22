export type AppDatabase = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      recipes: {
        Row: {
          id: string;
          title: string;
          category: string | null;
          ingredients: string | null;
          steps: string | null;
          description: string | null;
          cooking_time: number | null;
          video_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          ingredients?: string | null;
          steps?: string | null;
          description?: string | null;
          cooking_time?: number | null;
          video_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          category?: string | null;
          ingredients?: string | null;
          steps?: string | null;
          description?: string | null;
          cooking_time?: number | null;
          video_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      saved_recipes: {
        Row: {
          id: string;
          recipe_id: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          user_id: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "saved_recipes_recipe_id_fkey";
            columns: ["recipe_id"];
            isOneToOne: false;
            referencedRelation: "recipes";
            referencedColumns: ["id"];
          },
        ];
      };
      likes: {
        Row: {
          id: string;
          recipe_id: string;
          user_id: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          user_id: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};