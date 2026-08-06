-- Ensure is_admin() function exists and works securely
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Employees Table
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.employees;
DROP POLICY IF EXISTS "Enable all for admins" ON public.employees;

CREATE POLICY "Enable read access for all" ON public.employees FOR SELECT USING (true);
CREATE POLICY "Enable all for admins" ON public.employees FOR ALL USING (public.is_admin());

-- 2. Menus
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.menus;
DROP POLICY IF EXISTS "Enable all for admins" ON public.menus;
CREATE POLICY "Enable read access for all" ON public.menus FOR SELECT USING (true);
CREATE POLICY "Enable all for admins" ON public.menus FOR ALL USING (public.is_admin());

-- 3. Categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.categories;
DROP POLICY IF EXISTS "Enable all for admins" ON public.categories;
CREATE POLICY "Enable read access for all" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Enable all for admins" ON public.categories FOR ALL USING (public.is_admin());

-- 4. Restaurant Settings
ALTER TABLE public.restaurant_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all" ON public.restaurant_settings;
DROP POLICY IF EXISTS "Enable all for admins" ON public.restaurant_settings;
CREATE POLICY "Enable read access for all" ON public.restaurant_settings FOR SELECT USING (true);
CREATE POLICY "Enable all for admins" ON public.restaurant_settings FOR ALL USING (public.is_admin());

-- 5. Customer Reviews
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable insert for all" ON public.customer_reviews;
DROP POLICY IF EXISTS "Enable read for admins" ON public.customer_reviews;
CREATE POLICY "Enable insert for all" ON public.customer_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for admins" ON public.customer_reviews FOR SELECT USING (public.is_admin());

-- 6. Service Requests
ALTER TABLE public.service_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable insert for all" ON public.service_requests;
DROP POLICY IF EXISTS "Enable all for admins" ON public.service_requests;
CREATE POLICY "Enable insert for all" ON public.service_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable all for admins" ON public.service_requests FOR ALL USING (public.is_admin());

