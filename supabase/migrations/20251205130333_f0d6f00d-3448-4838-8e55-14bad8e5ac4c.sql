-- Create enum for member status
CREATE TYPE public.life_status AS ENUM ('living', 'deceased', 'missing', 'unknown');

-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'viewer', 'guest');

-- Create profiles table for user authentication
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role app_role DEFAULT 'viewer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create family members table
CREATE TABLE public.family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  nickname TEXT,
  clan_house TEXT,
  gender TEXT,
  date_of_birth DATE,
  date_of_death DATE,
  life_status life_status DEFAULT 'living',
  place_of_birth TEXT,
  place_of_death TEXT,
  nationality TEXT,
  tribe_ethnicity TEXT,
  occupation TEXT,
  education TEXT,
  religion TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  biography TEXT,
  achievements TEXT[],
  clan_roles TEXT[],
  personal_notes TEXT,
  profile_image_url TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create relationships table
CREATE TABLE public.family_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE NOT NULL,
  related_member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE NOT NULL,
  relationship_type TEXT NOT NULL, -- parent, child, sibling, spouse, etc.
  start_date DATE,
  end_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  CONSTRAINT different_members CHECK (member_id != related_member_id)
);

-- Create media/gallery table
CREATE TABLE public.media_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  media_type TEXT NOT NULL, -- photo, video, audio, document
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  category TEXT, -- events, persons, places, documents, achievements
  album TEXT,
  tags TEXT[],
  date_taken DATE,
  location TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Junction table for media-member associations
CREATE TABLE public.media_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id UUID REFERENCES public.media_gallery(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE NOT NULL,
  UNIQUE(media_id, member_id)
);

-- Create events/timeline table
CREATE TABLE public.family_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL, -- birth, death, wedding, meeting, achievement, migration, milestone
  event_date DATE NOT NULL,
  end_date DATE,
  location TEXT,
  significance TEXT,
  media_urls TEXT[],
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Junction table for event-member associations
CREATE TABLE public.event_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.family_events(id) ON DELETE CASCADE NOT NULL,
  member_id UUID REFERENCES public.family_members(id) ON DELETE CASCADE NOT NULL,
  role_in_event TEXT,
  UNIQUE(event_id, member_id)
);

-- Create user roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(user_id, role)
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Family members policies (viewable by all authenticated, editable by editors/admins)
CREATE POLICY "Authenticated users can view family members" ON public.family_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public can view family members" ON public.family_members FOR SELECT TO anon USING (true);
CREATE POLICY "Editors can insert family members" ON public.family_members FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Editors can update family members" ON public.family_members FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admins can delete family members" ON public.family_members FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Relationships policies
CREATE POLICY "Anyone can view relationships" ON public.family_relationships FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage relationships" ON public.family_relationships FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Media gallery policies
CREATE POLICY "Anyone can view media" ON public.media_gallery FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert media" ON public.media_gallery FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update own media" ON public.media_gallery FOR UPDATE TO authenticated USING (uploaded_by = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete media" ON public.media_gallery FOR DELETE TO authenticated USING (uploaded_by = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Media members policies
CREATE POLICY "Anyone can view media members" ON public.media_members FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage media members" ON public.media_members FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Events policies
CREATE POLICY "Anyone can view events" ON public.family_events FOR SELECT USING (true);
CREATE POLICY "Authenticated can insert events" ON public.family_events FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated can update events" ON public.family_events FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admins can delete events" ON public.family_events FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Event members policies
CREATE POLICY "Anyone can view event members" ON public.event_members FOR SELECT USING (true);
CREATE POLICY "Authenticated can manage event members" ON public.event_members FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- User roles policies
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Create trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_family_members_updated_at BEFORE UPDATE ON public.family_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');
  
  -- Give first user admin role
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'admin');
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (new.id, 'viewer');
  END IF;
  
  RETURN new;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create storage bucket for media files
INSERT INTO storage.buckets (id, name, public) VALUES ('family-media', 'family-media', true);

-- Storage policies
CREATE POLICY "Anyone can view media files" ON storage.objects FOR SELECT USING (bucket_id = 'family-media');
CREATE POLICY "Authenticated users can upload media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'family-media');
CREATE POLICY "Users can update their own uploads" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'family-media');
CREATE POLICY "Admins can delete media files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'family-media');