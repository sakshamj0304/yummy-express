import type { MenuItem } from '../store/cartStore';

export interface GroupedMenuItem {
  baseName: string;
  image_url: string;
  is_veg: boolean;
  description: string;
  tags?: string[];
  variants: MenuItem[];
}

export function groupMenuItems(items: MenuItem[]): GroupedMenuItem[] {
  const groups = new Map<string, GroupedMenuItem>();

  items.forEach(item => {
    // Extract base name by removing variations like (Half), (Full), (Reg)
    // Matches patterns like " (Half)", " (Full)", " (Quarter)" at the end of the string
    let baseName = item.name.replace(/\s*\((Half|Full|Reg|Quarter|Small|Medium|Large)\)\s*$/i, '').trim();

    if (!groups.has(baseName)) {
      groups.set(baseName, {
        baseName,
        image_url: item.image_url,
        is_veg: item.is_veg,
        description: item.description,
        tags: item.tags,
        variants: []
      });
    }

    const group = groups.get(baseName);
    if (group) {
      group.variants.push(item);
    }
  });

  // Convert map to array and sort variants (e.g. Half before Full)
  const result = Array.from(groups.values());
  
  result.forEach(group => {
    group.variants.sort((a, b) => {
      const aLower = a.name.toLowerCase();
      const bLower = b.name.toLowerCase();
      
      // Order preference: Half before Full
      if (aLower.includes('(half)') && bLower.includes('(full)')) return -1;
      if (aLower.includes('(full)') && bLower.includes('(half)')) return 1;
      
      return a.price - b.price; // Fallback to price sorting
    });
  });

  return result;
}
