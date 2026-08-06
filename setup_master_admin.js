import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function createMasterAdmin() {
  const email = 'master@yummy.com';
  const password = 'MasterPassword123!';

  console.log("Checking if master admin exists...");
  
  // 1. Create the user
  const { data: user, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  let userId;

  if (createError) {
    if (createError.message.includes("already registered")) {
       console.log("Master admin already exists. Fetching ID...");
       const { data: { users } } = await supabase.auth.admin.listUsers();
       const existingUser = users.find(u => u.email === email);
       userId = existingUser?.id;
    } else {
       console.error("Error creating user:", createError);
       return;
    }
  } else {
    userId = user.user.id;
    console.log("Created master admin user.");
  }

  if (userId) {
    // 2. Ensure profile exists and role is admin
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: 'System Master Admin',
      role: 'admin'
    });

    if (profileError) {
       console.error("Error setting admin role:", profileError);
    } else {
       console.log("Successfully set master admin role in profiles.");
    }
  }
}

createMasterAdmin();
