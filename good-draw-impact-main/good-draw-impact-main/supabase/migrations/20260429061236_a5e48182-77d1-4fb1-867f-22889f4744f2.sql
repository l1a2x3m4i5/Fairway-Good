-- Enums
CREATE TYPE public.app_role AS ENUM ('subscriber', 'admin');
CREATE TYPE public.subscription_status AS ENUM ('active', 'inactive', 'cancelled', 'lapsed');
CREATE TYPE public.subscription_plan AS ENUM ('monthly', 'yearly');
CREATE TYPE public.draw_status AS ENUM ('draft', 'simulated', 'published');
CREATE TYPE public.draw_logic AS ENUM ('random', 'algorithmic');
CREATE TYPE public.payment_status AS ENUM ('pending', 'verified', 'paid');

-- Charities
CREATE TABLE public.charities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  upcoming_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles (user data, NOT roles)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  subscription_status public.subscription_status NOT NULL DEFAULT 'inactive',
  subscription_plan public.subscription_plan,
  subscription_renewal_date TIMESTAMPTZ,
  charity_id UUID REFERENCES public.charities(id) ON DELETE SET NULL,
  charity_percentage INTEGER NOT NULL DEFAULT 10 CHECK (charity_percentage >= 10 AND charity_percentage <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User roles (separate table for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Golf scores
CREATE TABLE public.golf_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
  date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, date)
);

CREATE INDEX idx_golf_scores_user ON public.golf_scores(user_id, date DESC);

-- Trigger: keep max 5 scores per user (delete oldest by date when 6th added)
CREATE OR REPLACE FUNCTION public.enforce_max_scores()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.golf_scores
  WHERE id IN (
    SELECT id FROM public.golf_scores
    WHERE user_id = NEW.user_id
    ORDER BY date ASC, created_at ASC
    OFFSET 5
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_max_scores
AFTER INSERT ON public.golf_scores
FOR EACH ROW EXECUTE FUNCTION public.enforce_max_scores();

-- Draw months
CREATE TABLE public.draw_months (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month_year TEXT NOT NULL UNIQUE,
  status public.draw_status NOT NULL DEFAULT 'draft',
  draw_logic public.draw_logic NOT NULL DEFAULT 'random',
  drawn_numbers INTEGER[] DEFAULT NULL,
  prize_pool_total NUMERIC(12,2) NOT NULL DEFAULT 0,
  jackpot_carry_forward NUMERIC(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Draw entries (winners)
CREATE TABLE public.draw_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draw_month_id UUID NOT NULL REFERENCES public.draw_months(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_scores INTEGER[] NOT NULL,
  matched_count INTEGER NOT NULL CHECK (matched_count IN (3,4,5)),
  prize_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  payment_status public.payment_status NOT NULL DEFAULT 'pending',
  proof_url TEXT,
  verified_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_draw_entries_user ON public.draw_entries(user_id);
CREATE INDEX idx_draw_entries_month ON public.draw_entries(draw_month_id);

-- has_role helper (security definer)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

-- Auto-create profile + subscriber role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'subscriber')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS
ALTER TABLE public.charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draw_months ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.draw_entries ENABLE ROW LEVEL SECURITY;

-- Charities: public read, admin write
CREATE POLICY "charities_public_read" ON public.charities FOR SELECT USING (true);
CREATE POLICY "charities_admin_insert" ON public.charities FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "charities_admin_update" ON public.charities FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "charities_admin_delete" ON public.charities FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Profiles: own + admin
CREATE POLICY "profiles_own_select" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_own_update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_admin_insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));

-- Roles: own read, admin write
CREATE POLICY "roles_own_select" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "roles_admin_all" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Golf scores: own + admin
CREATE POLICY "scores_own_select" ON public.golf_scores FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "scores_own_insert" ON public.golf_scores FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "scores_own_update" ON public.golf_scores FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "scores_own_delete" ON public.golf_scores FOR DELETE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Draw months: published readable by all auth, admin manage
CREATE POLICY "draws_read" ON public.draw_months FOR SELECT TO authenticated USING (status = 'published' OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "draws_admin_all" ON public.draw_months FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Draw entries: own + admin
CREATE POLICY "entries_own_select" ON public.draw_entries FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "entries_own_update_proof" ON public.draw_entries FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "entries_admin_insert" ON public.draw_entries FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "entries_admin_delete" ON public.draw_entries FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));