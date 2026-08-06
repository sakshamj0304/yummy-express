-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Create Security Questions Table
CREATE TABLE IF NOT EXISTS public.user_security (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id)
);

-- Allow inserting and selecting for security purposes
ALTER TABLE public.user_security ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can insert their own security" ON public.user_security FOR INSERT WITH CHECK (auth.uid() = user_id);
-- We need to read the question without being logged in during "Forgot Password"
CREATE POLICY "Anyone can read security questions" ON public.user_security FOR SELECT USING (true);


-- 2. Create RPC to fetch a user's question by email (Publicly accessible)
CREATE OR REPLACE FUNCTION get_security_question(email_address text)
RETURNS text AS $$
DECLARE
  v_question text;
  v_user_id uuid;
BEGIN
  -- Find the user ID from auth.users (Requires SECURITY DEFINER)
  SELECT id INTO v_user_id FROM auth.users WHERE email = email_address LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RETURN NULL;
  END IF;

  -- Get the question
  SELECT question INTO v_question FROM public.user_security WHERE user_id = v_user_id LIMIT 1;
  
  RETURN v_question;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3. Create RPC to reset the password if the answer is correct
CREATE OR REPLACE FUNCTION reset_password_with_answer(email_address text, security_answer text, new_password text)
RETURNS boolean AS $$
DECLARE
  v_user_id uuid;
  v_actual_answer text;
BEGIN
  -- Find the user ID from auth.users
  SELECT id INTO v_user_id FROM auth.users WHERE email = email_address LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verify the answer
  SELECT answer INTO v_actual_answer FROM public.user_security WHERE user_id = v_user_id LIMIT 1;
  
  IF lower(trim(v_actual_answer)) = lower(trim(security_answer)) THEN
    -- Correct answer! Update the password in auth.users using pgcrypto
    UPDATE auth.users 
    SET encrypted_password = crypt(new_password, gen_salt('bf')) 
    WHERE id = v_user_id;
    
    RETURN true;
  END IF;

  RETURN false;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Restrict Orders to Logged-in Users (as requested)
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;
CREATE POLICY "Users can create own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can create own order items" ON public.order_items;
CREATE POLICY "Users can create own order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_items.order_id AND user_id = auth.uid())
);
