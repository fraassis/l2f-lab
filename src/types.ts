export type AnimalType = 'dog' | 'cat' | 'mouse' | 'frog' | 'bird';

export type HairStyle = 'short' | 'spiky' | 'long' | 'curly' | 'ponytail';
export type HatStyle = 'none' | 'cap' | 'crown' | 'visor' | 'star' | 'headphones';
export type EyeStyle = 'happy' | 'star' | 'wink' | 'cool';
export type OutfitStyle = 'hoodie' | 'jacket' | 'overalls' | 'tshirt';
export type BackpackStyle = 'none' | 'jetpack' | 'cape' | 'wings';

export interface AvatarConfig {
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfitColor: string;
  hat: HatStyle;
  glasses: boolean;
  eyeStyle?: EyeStyle;
  outfitStyle?: OutfitStyle;
  backpack?: BackpackStyle;
}

export interface Explorer {
  id: string;
  user_id?: string;
  name: string;
  robot_name: string;
  robot_color: string;
  animal_type: AnimalType;
  origin_biome: string;
  avatar_config: AvatarConfig;
  xp: number;
  current_chapter: number;
}

export interface ChapterProgress {
  chapter_key: string;
  mission_key: string;
  completed: boolean;
  attempts: number;
  first_try: boolean;
  xp_earned: number;
  completed_at?: string;
}

export interface JournalEntry {
  id: string;
  chapter_key: string;
  story_choice: string;
  note: string;
  created_at: string;
}

export interface BadgeDef {
  key: string;
  icon: string;
  title: string;
  description: string;
}
