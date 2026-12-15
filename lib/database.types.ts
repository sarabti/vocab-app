export type Database = {
  public: {
    Tables: {
      words: {
        Row: {
          id: string;
          user_id: string;
          word: string;
          kind: "word" | "idiom";
          pronunciation_text: string | null;
          pronunciation_audio: string | null;
          persian_description: string;
          english_description: string;
          created_at: string;
          added_order: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          word: string;
          kind: "word" | "idiom";
          pronunciation_text?: string | null;
          pronunciation_audio?: string | null;
          persian_description?: string;
          english_description?: string;
          created_at?: string;
          added_order?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          word?: string;
          kind?: "word" | "idiom";
          pronunciation_text?: string | null;
          pronunciation_audio?: string | null;
          persian_description?: string;
          english_description?: string;
          created_at?: string;
          added_order?: number;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
