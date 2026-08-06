import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('Seeding categories...');
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .insert([
      { name: 'Beverages', display_order: 1 },
      { name: 'Snacks', display_order: 2 },
      { name: 'Desserts', display_order: 3 },
    ])
    .select();

  if (catError) {
    console.error('Error inserting categories:', catError);
    return;
  }

  const beverages = categories.find((c) => c.name === 'Beverages').id;
  const snacks = categories.find((c) => c.name === 'Snacks').id;
  const desserts = categories.find((c) => c.name === 'Desserts').id;

  console.log('Seeding menus...');
  const { error: menuError } = await supabase
    .from('menus')
    .insert([
      { category_id: beverages, name: 'Cappuccino', description: 'Rich espresso with steamed milk', price: 150, is_veg: true },
      { category_id: beverages, name: 'Cold Coffee', description: 'Refreshing iced coffee', price: 180, is_veg: true },
      { category_id: snacks, name: 'Grilled Sandwich', description: 'Cheese & veggie delight', price: 120, is_veg: true },
      { category_id: snacks, name: 'Chicken Wrap', description: 'Spicy chicken wrap', price: 200, is_veg: false },
      { category_id: desserts, name: 'Chocolate Brownie', description: 'Warm fudgy brownie', price: 160, is_veg: true },
    ]);

  if (menuError) {
    console.error('Error inserting menus:', menuError);
    return;
  }
  
  console.log('Seeding tables...');
  await supabase.from('tables').insert([
    { table_number: 1, capacity: 4, qr_code: 'table-1-qr' },
    { table_number: 2, capacity: 2, qr_code: 'table-2-qr' },
    { table_number: 3, capacity: 6, qr_code: 'table-3-qr' },
  ]);

  console.log('Database seeded successfully!');
}

seed();
