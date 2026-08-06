-- ==========================================
-- YUMMY EXPRESS: MEGA UPDATE PHASE 2 & 3
-- ==========================================

-- 1. ADD YUMMY COINS TO PROFILES (Loyalty Program)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS yummy_coins integer DEFAULT 0;

-- 2. CREATE ORDER REVIEWS TABLE (Google Review Booster)
CREATE TABLE IF NOT EXISTS public.order_reviews (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
    rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
    private_comment text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for order_reviews
ALTER TABLE public.order_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.order_reviews;
CREATE POLICY "Enable read access for all users" ON public.order_reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.order_reviews;
CREATE POLICY "Enable insert for authenticated users" ON public.order_reviews FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 3. CREATE INGREDIENTS TABLE (Inventory Management)
CREATE TABLE IF NOT EXISTS public.ingredients (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    unit text NOT NULL, -- e.g., 'kg', 'liters', 'pieces'
    current_stock numeric DEFAULT 0,
    threshold numeric DEFAULT 0, -- low stock warning level
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for ingredients
ALTER TABLE public.ingredients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.ingredients;
CREATE POLICY "Enable read access for all users" ON public.ingredients FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable all access for admins" ON public.ingredients;
CREATE POLICY "Enable all access for admins" ON public.ingredients FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- 4. CREATE MENU INGREDIENTS MAPPING (Inventory Management)
CREATE TABLE IF NOT EXISTS public.menu_ingredients (
    menu_id uuid REFERENCES public.menus(id) ON DELETE CASCADE,
    ingredient_id uuid REFERENCES public.ingredients(id) ON DELETE CASCADE,
    quantity_required numeric NOT NULL,
    PRIMARY KEY (menu_id, ingredient_id)
);

-- RLS for menu_ingredients
ALTER TABLE public.menu_ingredients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.menu_ingredients;
CREATE POLICY "Enable read access for all users" ON public.menu_ingredients FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable all access for admins" ON public.menu_ingredients;
CREATE POLICY "Enable all access for admins" ON public.menu_ingredients FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- 5. CREATE TABLE RESERVATIONS (Pre-booking)
CREATE TABLE IF NOT EXISTS public.table_reservations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id),
    date date NOT NULL,
    time time without time zone NOT NULL,
    party_size integer NOT NULL,
    status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Cancelled')),
    special_requests text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for table_reservations
ALTER TABLE public.table_reservations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read for own reservations" ON public.table_reservations;
CREATE POLICY "Enable read for own reservations" ON public.table_reservations FOR SELECT USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'staff')));
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.table_reservations;
CREATE POLICY "Enable insert for authenticated users" ON public.table_reservations FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Enable update for admins" ON public.table_reservations;
CREATE POLICY "Enable update for admins" ON public.table_reservations FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND (profiles.role = 'admin' OR profiles.role = 'staff'))
);

-- 6. CREATE STORE SETTINGS
CREATE TABLE IF NOT EXISTS public.store_settings (
    id integer PRIMARY KEY DEFAULT 1,
    google_maps_review_link text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for store_settings
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.store_settings;
CREATE POLICY "Enable read access for all users" ON public.store_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable all access for admins" ON public.store_settings;
CREATE POLICY "Enable all access for admins" ON public.store_settings FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
);

-- Insert default setting
INSERT INTO public.store_settings (id, google_maps_review_link)
VALUES (1, 'https://g.page/r/your-restaurant/review')
ON CONFLICT (id) DO NOTHING;

-- 7. INVENTORY AUTO-DEDUCT TRIGGER
CREATE OR REPLACE FUNCTION public.deduct_inventory_on_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    ing_record RECORD;
BEGIN
    -- Loop through all ingredients required for the inserted menu item
    FOR ing_record IN
        SELECT ingredient_id, quantity_required 
        FROM public.menu_ingredients 
        WHERE menu_id = NEW.menu_id
    LOOP
        -- Deduct the inventory based on the quantity ordered
        UPDATE public.ingredients
        SET current_stock = current_stock - (ing_record.quantity_required * NEW.quantity)
        WHERE id = ing_record.ingredient_id;
    END LOOP;
    
    RETURN NEW;
END;
$$;

-- Create trigger on order_items insert
DROP TRIGGER IF EXISTS trg_deduct_inventory ON public.order_items;
CREATE TRIGGER trg_deduct_inventory
AFTER INSERT ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.deduct_inventory_on_order();
