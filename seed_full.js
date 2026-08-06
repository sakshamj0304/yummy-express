import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function seedData() {
  console.log('Loading JSON data...');
  const data1 = JSON.parse(fs.readFileSync('./menu_data_1.json', 'utf8'));
  const data2 = JSON.parse(fs.readFileSync('./menu_data_2.json', 'utf8'));
  const allData = [...data1, ...data2];

  for (let i = 0; i < allData.length; i++) {
    const cat = allData[i];
    console.log(`Processing category: ${cat.category}`);

    // Insert Category
    const { data: categoryData, error: catError } = await supabase
      .from('categories')
      .upsert([{ name: cat.category, display_order: i + 10 }])
      .select()
      .single();

    if (catError) {
      console.error(`Error inserting category ${cat.category}:`, catError);
      continue;
    }

    // Prepare Items
    const itemsToInsert = cat.items.map(item => ({
      category_id: categoryData.id,
      name: item.name,
      description: '',
      price: item.price,
      is_veg: !item.name.toLowerCase().includes('chicken') && !item.name.toLowerCase().includes('mutton') && !item.name.toLowerCase().includes('egg')
    }));

    // Insert Items
    const { error: menuError } = await supabase
      .from('menus')
      .insert(itemsToInsert);

    if (menuError) {
      console.error(`Error inserting items for ${cat.category}:`, menuError);
    } else {
      console.log(`Successfully inserted ${itemsToInsert.length} items for ${cat.category}.`);
    }
  }

  console.log('Finished full seeding process!');
}

seedData();
