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
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
