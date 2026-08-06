import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

function generateAIImageUrl(itemName) {
  const prompt = `Authentic 100% pure veg Indian dish ${itemName}, no meat, no egg, rich Indian curry style food photography, photorealistic, 4k, cinematic lighting, top down view, Indian restaurant plating`;
  const encodedPrompt = encodeURIComponent(prompt);
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?width=600&height=600&nologo=true&seed=42`;
}

function generateAIDescription(itemName) {
  const lowerName = itemName.toLowerCase();
  
  if (lowerName.includes('paneer')) {
    return `Soft and succulent ${itemName} cooked in a rich, aromatic gravy. A vegetarian delight that pairs perfectly with naan or rice.`;
  }
  if (lowerName.includes('chaap') || lowerName.includes('tikka')) {
    return `Smoky and tender ${itemName}, marinated in authentic spices and grilled to perfection in a traditional tandoor.`;
  }
  if (lowerName.includes('dal') || lowerName.includes('chana') || lowerName.includes('rajma')) {
    return `Authentic ${itemName} slow-cooked to perfection with traditional Indian spices and a rich, creamy texture.`;
  }
  if (lowerName.includes('pizza')) {
    return `Hot and cheesy ${itemName}, baked fresh with a crispy crust, premium cheese, and delicious toppings.`;
  }
  if (lowerName.includes('rice') || lowerName.includes('biryani') || lowerName.includes('pulao')) {
    return `Fragrant and aromatic ${itemName}, cooked with premium basmati rice and a perfect blend of whole spices.`;
  }
  
  return `Enjoy our special ${itemName}, a deeply flavorful and exquisitely prepared dish crafted with the freshest ingredients to delight your taste buds.`;
}

function generateAITags(itemName) {
  const name = itemName.toLowerCase();
  const tags = [];
  if (name.includes('chilli') || name.includes('spicy') || name.includes('masala')) tags.push('Spicy 🌶️');
  if (name.includes('cake') || name.includes('sweet') || name.includes('brownie') || name.includes('dessert') || name.includes('ice cream')) tags.push('Dessert 🍰');
  if (name.includes('special') || name.includes('chef')) tags.push('Chef Special 👨‍🍳');
  if (name.includes('cheese') || name.includes('cheesy')) tags.push('Cheesy 🧀');
  if (name.includes('pizza') || name.includes('burger')) tags.push('Fast Food 🍔');
  if (name.includes('coffee') || name.includes('shake') || name.includes('tea') || name.includes('mojito')) tags.push('Beverage 🥤');
  if (name.includes('healthy') || name.includes('salad') || name.includes('diet')) tags.push('Healthy 🥗');
  if (tags.length === 0) tags.push('Must Try ✨');
  return tags.slice(0, 2);
}

const delay = ms => new Promise(res => setTimeout(res, ms));

async function backfill() {
  console.log("Fetching menu items...");
  const { data: menus, error } = await supabase.from('menus').select('id, name, image_url, description, tags').order('id');
  
  if (error) {
    console.error("Error fetching menus:", error);
    return;
  }
  
  const numBatches = 6;
  const batchSize = Math.ceil(menus.length / numBatches);
  console.log(`Found ${menus.length} items. Dividing into ${numBatches} sections (approx ${batchSize} items each)...`);
  
  for (let b = 0; b < numBatches; b++) {
    const batch = menus.slice(b * batchSize, (b + 1) * batchSize);
    console.log(`\n=== Starting Section ${b + 1}/${numBatches} (${batch.length} items) ===`);
    
    for (const item of batch) {
      console.log(`Generating perfect image for: ${item.name}...`);
      
      const imageUrl = generateAIImageUrl(item.name);
      const updates = {
          description: generateAIDescription(item.name),
          tags: generateAITags(item.name),
          image_url: imageUrl
      };
      
      try {
        // Pre-warm the cache by fetching the image! This ensures the AI generates it on their server.
        // We use fetch just to trigger the generation, but we don't need to save the blob.
        const res = await fetch(imageUrl, { method: 'HEAD' });
        if (!res.ok) throw new Error("Image fetch failed with status " + res.status);
        
        const { error: updateError } = await supabase.from('menus').update(updates).eq('id', item.id);
        if (updateError) throw updateError;
        
        console.log(`✅ Success: ${item.name}`);
      } catch (err) {
        console.error(`❌ Failed: ${item.name}`, err.message);
      }
      
      // Wait to prevent overwhelming the AI service or Supabase
      await delay(1000);
    }
    
    if (b < numBatches - 1) {
      console.log(`\nSection ${b + 1} complete! Cooling down for 5 seconds before next section...`);
      await delay(5000);
    }
  }
  
  console.log("\n🎉 Perfect Image Generation Complete!");
}

backfill();
