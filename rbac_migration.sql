-- Migration for Role-Based Access Control (Admin vs Staff)

-- 1. Create permission_requests table
CREATE TABLE public.permission_requests (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    staff_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    action_type text NOT NULL CHECK (action_type IN ('ADD_MENU', 'EDIT_MENU', 'DELETE_MENU', 'CANCEL_ORDER')),
    target_data jsonb NOT NULL,
    status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    admin_notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    resolved_at timestamp with time zone
);

-- 2. Enable RLS
ALTER TABLE public.permission_requests ENABLE ROW LEVEL SECURITY;

-- 3. Policies for permission_requests
-- Admin can do everything
CREATE POLICY "Admin can manage all permission requests" 
ON public.permission_requests 
FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Staff can view their own requests
CREATE POLICY "Staff can view own requests" 
ON public.permission_requests 
FOR SELECT USING (
    auth.uid() = staff_id
);

-- Staff can create requests
CREATE POLICY "Staff can create requests" 
ON public.permission_requests 
FOR INSERT WITH CHECK (
    auth.uid() = staff_id
);

-- 4. Enable Realtime for permission requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.permission_requests;

-- 5. Seed an Admin User Profile manually if needed
-- Note: Replace UUIDs with actual auth.users UUIDs once they sign up.
