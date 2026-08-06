-- 1. Add tags to menus
ALTER TABLE public.menus ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- 2. Create menu_addons table
CREATE TABLE IF NOT EXISTS public.menu_addons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_id UUID REFERENCES public.menus(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price NUMERIC NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 3. Add addons to order_items
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS addons JSONB DEFAULT '[]'::jsonb;

-- 4. Enable RLS on menu_addons
ALTER TABLE public.menu_addons ENABLE ROW LEVEL SECURITY;

-- 5. Create Policies for menu_addons
DROP POLICY IF EXISTS "Enable read access for all users" ON public.menu_addons;
CREATE POLICY "Enable read access for all users" ON public.menu_addons FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable insert for authenticated admins" ON public.menu_addons;
CREATE POLICY "Enable insert for authenticated admins" ON public.menu_addons FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Enable update for authenticated admins" ON public.menu_addons;
CREATE POLICY "Enable update for authenticated admins" ON public.menu_addons FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

DROP POLICY IF EXISTS "Enable delete for authenticated admins" ON public.menu_addons;
CREATE POLICY "Enable delete for authenticated admins" ON public.menu_addons FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);
