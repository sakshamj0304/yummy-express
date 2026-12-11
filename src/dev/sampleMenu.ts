// Local-only fallback so the home page can be built and checked while the
// database is unreachable. Used only when import.meta.env.DEV is true.
import type { MenuItem } from '../store/cartStore';

const raw: Record<string, [string, number, string?][]> = {
  Momos: [['Veg Momos (6 Pcs.)', 90], ['Paneer Momos (6 Pcs.)', 110], ['Tandoori Veg Momos (8 Pcs.)', 160, 'Must Try ✨'], ['Afghani Paneer Momos (8 Pcs.)', 210]],
  'South Indian': [['Masala Dosa', 100, 'Must Try ✨'], ['Paneer Dosa', 140], ['Plain Idli (2 Pcs.)', 100], ['Mix Uttpam', 130]],
  Pizza: [['Margherita', 139], ['Farmhouse', 179], ['Tandoori Paneer', 209, 'Chef Special 👨‍🍳'], ['Makhani Delight', 249]],
  Burger: [["Bachelor's Burger", 50], ['Paneer Burger', 70], ['Tandoori Burger', 80, 'Spicy 🌶️'], ['Cheese Bomb Burger', 110, 'Must Try ✨']],
  'Chaalbaz Chinese': [['Chilly Potato', 90, 'Spicy 🌶️'], ['Honey Chilly Potato', 110], ['Chilly Paneer (Dry)', 230], ['Veg Manchurian (Gravy)', 160]],
  Shakes: [['Chocolate Shake', 99], ['Chocolate Oreo Shake', 130, 'Must Try ✨'], ['Kit-kat Shakes', 130]],
  'Cold Coffee': [['Cold Coffee', 90], ['Hazelnut Iced Cold Coffee', 120], ['Cold Coffee With Ice Cream', 130]],
};

export const sampleCategories = Object.keys(raw).map((name, i) => ({
  id: `dev-cat-${i}`,
  name,
  display_order: i,
}));

export const sampleMenus: MenuItem[] = Object.entries(raw).flatMap(([, items], ci) =>
  items.map(([name, price, tag], ii) => ({
    id: `dev-item-${ci}-${ii}`,
    category_id: `dev-cat-${ci}`,
    name,
    description: '',
    price,
    image_url: '',
    is_veg: true,
    is_available: true,
    tags: tag ? [tag] : [],
    menu_addons: [],
  })),
);
