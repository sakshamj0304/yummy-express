-- Allow anonymous/staff inserts for POS orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- We allow anyone to insert orders (needed for POS staff who are not logged into Supabase Auth)
CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);


ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can create own order items" ON public.order_items;
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;

-- We allow anyone to insert order items (needed for POS)
CREATE POLICY "Anyone can create order items" ON public.order_items FOR INSERT WITH CHECK (true);
