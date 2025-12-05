export type LifeStatus = 'living' | 'deceased' | 'missing' | 'unknown';
export type AppRole = 'admin' | 'editor' | 'viewer' | 'guest';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: AppRole;
  created_at: string;
  updated_at: string;
}

export interface FamilyMember {
  id: string;
  full_name: string;
  nickname: string | null;
  clan_house: string | null;
  gender: string | null;
  date_of_birth: string | null;
  date_of_death: string | null;
  life_status: LifeStatus;
  place_of_birth: string | null;
  place_of_death: string | null;
  nationality: string | null;
  tribe_ethnicity: string | null;
  occupation: string | null;
  education: string | null;
  religion: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  biography: string | null;
  achievements: string[] | null;
  clan_roles: string[] | null;
  personal_notes: string | null;
  profile_image_url: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface FamilyRelationship {
  id: string;
  member_id: string;
  related_member_id: string;
  relationship_type: string;
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface MediaGallery {
  id: string;
  title: string;
  description: string | null;
  media_type: string;
  file_url: string;
  thumbnail_url: string | null;
  category: string | null;
  album: string | null;
  tags: string[] | null;
  date_taken: string | null;
  location: string | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface FamilyEvent {
  id: string;
  title: string;
  description: string | null;
  event_type: string;
  event_date: string;
  end_date: string | null;
  location: string | null;
  significance: string | null;
  media_urls: string[] | null;
  created_by: string | null;
  created_at: string;
}

export interface EventMember {
  id: string;
  event_id: string;
  member_id: string;
  role_in_event: string | null;
}

export interface MediaMember {
  id: string;
  media_id: string;
  member_id: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}
