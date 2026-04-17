-- Supabase Schema for AuraTwin Hackathon

-- Enable UUID extension in case it's not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Health Metrics table
CREATE TABLE IF NOT EXISTS public.health_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    -- Biomarkers
    glucose_level FLOAT DEFAULT 90.0,
    cortisol_level FLOAT DEFAULT 15.0,
    hrv FLOAT DEFAULT 60.0,
    -- Habit Inputs (0 to 100 scales or concrete values)
    habit_sugar_intake INT DEFAULT 50, -- Grams of added sugar / day
    habit_sleep_hours INT DEFAULT 7,
    habit_activity_level INT DEFAULT 50, -- Scale 0-100 (0=Sedentary, 100=Athlete)
    
    -- Organ Stress and Bio Age calculated by Predictive Engine
    biological_age FLOAT,
    stress_heart FLOAT,   -- Scale 0-100
    stress_liver FLOAT,   -- Scale 0-100
    stress_brain FLOAT    -- Scale 0-100
);

-- Basic RLS setup for authenticated users
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own health metrics"
ON public.health_metrics
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can select their own health metrics"
ON public.health_metrics
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own health metrics"
ON public.health_metrics
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Trigger to create a profile automatically when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
