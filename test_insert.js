import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function testInsert() {
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: 'master@yummy.com',
    password: 'MasterPassword123!'
  });

  if (signInError) {
    console.error("Sign in failed:", signInError.message);
    return;
  }
  console.log("Signed in as master admin");

  const { data, error } = await supabase.from('employees').insert([{
    name: 'Test',
    pin: '9999',
    role: 'waiter'
  }]).select();

  if (error) {
    console.error("Insert failed:", error.message);
  } else {
    console.log("Insert succeeded!", data);
    // Cleanup
    await supabase.from('employees').delete().eq('pin', '9999');
  }
}

testInsert();
