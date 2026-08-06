import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function testOrder() {
  // First, we sign up a fake customer to get a valid session
  const email = 'testcustomer' + Date.now() + '@example.com';
  console.log("Signing up as", email);
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password: 'password123'
  });

  if (signUpError) {
    console.error("SignUp Error:", signUpError.message);
    return;
  }
  
  const userId = signUpData.user.id;
  console.log("Customer signed up. UID:", userId);

  // Now we try to insert an order
  console.log("Attempting to insert order...");
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert([{
      user_id: userId,
      total_amount: 100,
      status: 'Placed',
      payment_status: 'Pending',
      customer_name: 'Test Customer',
      table_number: 'Takeaway'
    }])
    .select()
    .single();

  if (orderError) {
    console.error("Order Insert Error Details:", JSON.stringify(orderError, null, 2));
  } else {
    console.log("Order Insert Success!", orderData);
  }
}

testOrder();
