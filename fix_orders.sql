-- Run this in your Supabase SQL Editor to fix the missing columns error for orders

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS table_number TEXT;

-- Also let's update the orders policy so customers can actually see their orders even with RLS enabled
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);

-- Make sure the master admin can see them too
DROP POLICY IF EXISTS "Enable all for admins" ON public.orders;
CREATE POLICY "Enable all for admins" ON public.orders FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
