import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

// Use the Service Role Key to bypass RLS
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function forceAdmin() {
  const email = 'saksham1@gmail.com';
  console.log(`Looking up user with email: ${email}...`);

  // Get user from auth schema (requires service role key or admin privileges in Supabase)
  const { data: users, error: userError } = await supabase.auth.admin.listUsers();
  
  if (userError) {
    console.error('Failed to list users:', userError.message);
    return;
  }

  const user = users.users.find(u => u.email === email);

  if (!user) {
    console.error(`User ${email} not found!`);
    return;
  }

  console.log(`Found user ${email} with ID: ${user.id}`);
  console.log('Updating profile to admin...');

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ role: 'admin' })
    .eq('id', user.id);

  if (updateError) {
    console.error('Failed to update role:', updateError.message);
  } else {
    console.log('✅ Success! Role updated to admin.');
  }
}

forceAdmin();
