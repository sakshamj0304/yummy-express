-- Completely reset orders and order_items policies
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.orders;
DROP POLICY IF EXISTS "Enable all for admins" ON public.orders;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.orders;
DROP POLICY IF EXISTS "Enable read access for all" ON public.orders;
DROP POLICY IF EXISTS "Users can view own order items" ON public.orders;
DROP POLICY IF EXISTS "Enable insert for all" ON public.orders;

-- Now recreate the minimum necessary policies
CREATE POLICY "Enable all for admins" ON public.orders FOR ALL USING (public.is_admin());
CREATE POLICY "Enable insert for all" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for all" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Enable update for all" ON public.orders FOR UPDATE USING (true);


ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can create own order items" ON public.order_items;
DROP POLICY IF EXISTS "Enable all for admins" ON public.order_items;
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
DROP POLICY IF EXISTS "Enable insert for all" ON public.order_items;

CREATE POLICY "Enable all for admins" ON public.order_items FOR ALL USING (public.is_admin());
CREATE POLICY "Enable insert for all" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for all" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Enable update for all" ON public.order_items FOR UPDATE USING (true);
