import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function alterTable() {
  const { data, error } = await supabase.rpc('run_sql', {
    sql_query: `
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS customer_name TEXT;
      ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS table_number TEXT;
    `
  });

  if (error) {
    console.error("RPC Error:", error.message);
  } else {
    console.log("Alter table success!");
  }
}

alterTable();
