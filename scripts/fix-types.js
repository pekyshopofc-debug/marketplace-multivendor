const fs = require('fs');
const path = require('path');

const content = `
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
      [key: string]: {
        Row: Record<string, any>
        Insert: Record<string, any>
        Update: Record<string, any>
      }
    }
    Views: {
      [key: string]: {
        Row: Record<string, any>
        Insert: Record<string, any>
        Update: Record<string, any>
      }
    }
  }
}
`;

try {
    fs.writeFileSync(path.join(__dirname, '../types.ts'), content, { encoding: 'utf8', flag: 'w' });
    console.log('Successfully rewrote types.ts');
    console.log('Content preview:', content.substring(0, 50));
} catch (err) {
    console.error('Failed to write types.ts:', err);
    process.exit(1);
}
