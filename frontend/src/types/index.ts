// User and Auth Types
export interface User {
  id: number;
  email: string;
  has_profile: boolean;
  profile_complete: boolean;
}

export interface Token {
  access_token: string;
  token_type: string;
}

// Profile Types
export interface Profile {
  id: number;
  display_name: string;
  age: number;
  gender: string;
  looking_for: string[];
  location: string;
  bio: string;
  is_complete: boolean;

  // Personality
  openness?: number;
  conscientiousness?: number;
  extraversion?: number;
  agreeableness?: number;
  neuroticism?: number;
  attachment_style?: string;

  // Values
  core_values?: string[];
  life_goals?: LifeGoals;
  deal_breakers?: string[];

  // Lifestyle
  lifestyle?: LifestylePreferences;
  communication_style?: CommunicationPreferences;
  interests?: string[];
  prompts?: ProfilePrompt[];
}

export interface LifeGoals {
  relationship_type?: string;
  wants_children?: string;
  career_ambition?: string;
}

export interface LifestylePreferences {
  social_battery?: string;
  ideal_weekend?: string;
  sleep_schedule?: string;
  cleanliness?: string;
  pets?: string;
  exercise_frequency?: string;
  diet?: string;
  drinking?: string;
  smoking?: string;
}

export interface CommunicationPreferences {
  texting_style?: string;
  response_time?: string;
  love_language?: string;
  conflict_style?: string;
}

export interface ProfilePrompt {
  question: string;
  answer: string;
}

// Matching Types
export interface CompatibilityBreakdown {
  overall_score: number;
  personality_score: number;
  values_score: number;
  lifestyle_score: number;
  communication_score: number;
  interests_score: number;
  compatibility_reasons: string[];
}

export interface Match {
  profile: Profile;
  compatibility: CompatibilityBreakdown;
  is_mutual: boolean;
}

// Messaging Types
export interface Message {
  id: number;
  sender_id: number;
  recipient_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  user: Profile;
  last_message?: Message;
  unread_count: number;
}

// Form Types for Profile Creation
export interface PersonalityAssessment {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export interface ValuesAssessment {
  core_values: string[];
  life_goals: LifeGoals;
  deal_breakers: string[];
}
