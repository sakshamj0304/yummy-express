// src/utils/aiGenerator.ts

/**
 * Generates an AI Image URL using reliable Unsplash premium images based on the item name.
 */
export function generateAIImageUrl(itemName: string): string {
  const lowerName = itemName.toLowerCase();
  const charSum = itemName.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  
  const pick = (arr: string[]) => {
    const id = arr[charSum % arr.length];
    return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=800`;
  };

  if (lowerName.includes('pizza')) {
    return pick(['1565299624946-b28f40a0ae38', '1513104890138-7c749659a591', '1604382355076-af4b0eb60143', '1590947132387-155cc3be7ce1']);
  }
  if (lowerName.includes('burger')) {
    return pick(['1568901346375-23c9450c58cd', '1550547660-d15459f4296b', '1586190848861-95aa15f40654']);
  }
  if (lowerName.includes('noodle') || lowerName.includes('chowmein')) {
    return pick(['1585032226651-759b368d7246', '1612929633738-8fe44f7ec841', '1552611052-33e04de081de']);
  }
  if (lowerName.includes('momo') || lowerName.includes('dumpling')) {
    return pick(['1496116218417-1a781b1c416c', '1541696432-82c6da8ce7bf']);
  }
  if (lowerName.includes('dosa') || lowerName.includes('uttpam') || lowerName.includes('idli')) {
    return pick(['1589301760014-d929f39ce9b1', '1630409351241-19395bd29ee6']);
  }
  if (lowerName.includes('roll') || lowerName.includes('wrap')) {
    return pick(['1626804475297-41607ea0d4eb', '1528735602780-2552fd46c7af']);
  }
  if (lowerName.includes('soup')) {
    return pick(['1547592180-85f173990554', '1548943487-a2e4d43615f5']);
  }
  if (lowerName.includes('rice') || lowerName.includes('biryani') || lowerName.includes('pulao') || lowerName.includes('chawal')) {
    return pick(['1633945274405-b6c8069047b0', '1563379091339-03b21ab4a4f8', '1596797038530-2c107229654b']);
  }
  if (lowerName.includes('roti') || lowerName.includes('naan') || lowerName.includes('paratha') || lowerName.includes('kulcha')) {
    return pick(['1626200419199-391ae4be7a41', '1601050690597-df0568f70950']);
  }
  if (lowerName.includes('thali')) {
    return pick(['1546833999-b9f581a1996d', '1626777174628-97170135d57b']);
  }
  if (lowerName.includes('coffee') || lowerName.includes('tea') || lowerName.includes('chai') || lowerName.includes('shake') || lowerName.includes('drink')) {
    return pick(['1497935586351-b67a49e012bf', '1513558161293-cdaf765ed2fd', '1556679343-c7306c1976bc']);
  }
  if (lowerName.includes('paneer') || lowerName.includes('dal') || lowerName.includes('kofta') || lowerName.includes('chana') || lowerName.includes('chole') || lowerName.includes('rajma') || lowerName.includes('curry') || lowerName.includes('masala')) {
    return pick(['1585937421612-70a008356fbe', '1610057099443-fde8c4d50f91', '1565557623262-b51c2513a641', '1606491956689-2ea866880c84', '1546069901-ba9599a7e63c']);
  }
  if (lowerName.includes('chaap') || lowerName.includes('tikka') || lowerName.includes('kebab') || lowerName.includes('tandoori')) {
    return pick(['1599487405705-8ebf1b34c148', '1555939594-58d7cb561ad1', '1625939886369-02688f1580f1']);
  }
  
  // Fallback for everything else
  return pick(['1482049016688-2d3e1b311543', '1504674900247-0877df9cc836', '1490645935967-10de6ba17061', '1473093295043-cdd812d0e601']);
}

/**
 * Generates a mouth-watering description based on the item name using deterministic rules.
 */
export function generateAIDescription(itemName: string): string {
  const lowerName = itemName.toLowerCase();
  if (lowerName.includes('paneer')) return `Soft and succulent ${itemName} cooked in a rich, aromatic gravy. A vegetarian delight perfect with naan.`;
  if (lowerName.includes('dal')) return `Authentic ${itemName} slow-cooked to perfection with traditional Indian spices and a rich tempering of ghee.`;
  if (lowerName.includes('chaap')) return `Smoky and tender ${itemName} marinated in robust spices and roasted to absolute perfection.`;
  if (lowerName.includes('rice') || lowerName.includes('biryani') || lowerName.includes('pulao')) return `Aromatic and flavorful ${itemName} made with premium long-grain basmati rice and exotic spices.`;
  if (lowerName.includes('pizza')) return `Delicious ${itemName} topped with premium mozzarella cheese, fresh veggies, and our signature sauce.`;
  if (lowerName.includes('dosa') || lowerName.includes('idli')) return `Crispy and authentic South Indian ${itemName}, served with freshly ground coconut chutney and tangy sambhar.`;
  if (lowerName.includes('momo')) return `Steamed to perfection, these hot and juicy ${itemName} are served with our signature spicy dipping sauce.`;
  if (lowerName.includes('mushroom')) return `Earthy and rich ${itemName}, prepared with farm-fresh ingredients in a mouth-watering masala.`;
  if (lowerName.includes('burger')) return `Juicy gourmet ${itemName} layered with fresh lettuce, tomatoes, melted cheese, and our special house sauce in a toasted bun.`;
  if (lowerName.includes('coffee') || lowerName.includes('latte')) return `Freshly brewed premium ${itemName} crafted into a perfect cup to kickstart your day with a rich aroma.`;
  
  return `Enjoy our special ${itemName}, a deeply flavorful and exquisitely prepared dish crafted with the freshest ingredients to delight your taste buds.`;
}

/**
 * Generates smart tags based on the item name.
 */
export function generateAITags(itemName: string): string[] {
  const name = itemName.toLowerCase();
  const tags: string[] = [];

  if (name.includes('chilli') || name.includes('spicy') || name.includes('masala')) {
    tags.push('Spicy 🌶️');
  }
  if (name.includes('cake') || name.includes('sweet') || name.includes('brownie') || name.includes('dessert') || name.includes('ice cream')) {
    tags.push('Dessert 🍰');
  }
  if (name.includes('special') || name.includes('chef')) {
    tags.push('Chef Special 👨‍🍳');
  }
  if (name.includes('cheese') || name.includes('cheesy')) {
    tags.push('Cheesy 🧀');
  }
  if (name.includes('pizza') || name.includes('burger')) {
    tags.push('Fast Food 🍔');
  }
  if (name.includes('coffee') || name.includes('shake') || name.includes('tea') || name.includes('mojito')) {
    tags.push('Beverage 🥤');
  }
  if (name.includes('healthy') || name.includes('salad') || name.includes('diet')) {
    tags.push('Healthy 🥗');
  }

  // If no specific tags match, maybe give a generic one or none.
  if (tags.length === 0) {
    tags.push('Must Try ✨');
  }

  return tags.slice(0, 2); // Max 2 tags looks best on UI
}
