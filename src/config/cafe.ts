// Everything on the customer home page that is text or a picture lives here,
// so it can be changed without touching the components.

export const cafe = {
  name: 'Yummy Express',
  tagline: 'Good Food Good Mood',
  // Fill these in; any left empty are simply not shown in the footer.
  address: '',
  phone: '',
  hours: '',
  instagram: '', // handle without @
  mapsUrl: '',
};

export interface HeroDish {
  key: string;
  name: string;        // first line of the title
  accent: string;      // second line, in orange script
  bgWord: string;      // the big faint word behind the dish
  kicker: string;      // small caps line above the title
  description: string;
  match: string;       // lower-case text used to find this dish in the live menu
  fallbackPrice: number; // shown if the live menu has no match
  image: string;
  spin: boolean;       // round plates turn with the scroll; burgers and glasses float
}

export const heroDishes: HeroDish[] = [
  {
    key: 'pizza',
    name: 'Tandoori Paneer',
    accent: 'Pizza',
    bgWord: 'Pizza',
    kicker: 'Special Pizza · Chef ki pasand',
    description: 'Tandoori sauce, smoky paneer cubes, onion and red & green capsicum on a cheesy base.',
    match: 'tandoori paneer',
    fallbackPrice: 209,
    image: '/dishes/pizza.webp',
    spin: true,
  },
  {
    key: 'burger',
    name: 'Cheese Bomb',
    accent: 'Burger',
    bgWord: 'Burger',
    kicker: 'Burger · Extra cheesy',
    description: 'Crispy veg patty, a waterfall of melted cheese, fresh lettuce, tomato and onion.',
    match: 'cheese bomb burger',
    fallbackPrice: 110,
    image: '/dishes/burger.webp',
    spin: false,
  },
  {
    key: 'momos',
    name: 'Tandoori Veg',
    accent: 'Momos',
    bgWord: 'Momos',
    kicker: 'Momos · 8 pcs',
    description: 'Juicy veg momos tossed in tandoori masala, charred and served with spicy red chutney.',
    match: 'tandoori veg momos',
    fallbackPrice: 160,
    image: '/dishes/momos.webp',
    spin: true,
  },
  {
    key: 'dosa',
    name: 'Masala',
    accent: 'Dosa',
    bgWord: 'Dosa',
    kicker: 'South Indian · Crispy',
    description: 'Golden, paper-thin dosa with aloo masala, hot sambhar and two chutneys.',
    match: 'masala dosa',
    fallbackPrice: 100,
    image: '/dishes/dosa.webp',
    spin: true,
  },
  {
    key: 'shake',
    name: 'Chocolate Oreo',
    accent: 'Shake',
    bgWord: 'Shake',
    kicker: 'Shakespeare · Thick & creamy',
    description: 'Thick chocolate shake blended with Oreo, topped with cream and cookie crumbs.',
    match: 'chocolate oreo shake',
    fallbackPrice: 130,
    image: '/dishes/shake.webp',
    spin: false,
  },
  {
    key: 'coldcoffee',
    name: 'Cold Coffee',
    accent: 'with Ice Cream',
    bgWord: 'Coffee',
    kicker: 'Cold Coffee · Chilled',
    description: 'Creamy chilled coffee crowned with a scoop of vanilla ice cream and chocolate drizzle.',
    match: 'cold coffee with ice cream',
    fallbackPrice: 130,
    image: '/dishes/coldcoffee.webp',
    spin: false,
  },
];

export const marqueeRows = [
  ['Momos', 'Pizza', 'Burger', 'Masala Dosa', 'Chaalbaz Chinese', 'Garlic Bread'],
  ['Cold Coffee', 'Shakes', 'Mojito', 'Maggie', 'Pav Bhaji', 'Nachos'],
];

// The scroll-lit paragraph. {pizza}, {momos} etc. become small dish pictures.
export const promiseText =
  'Every order is made fresh when you ask for it. {pizza} Pizza straight out of the oven, {momos} momos off the tandoor, {shake} shakes blended thick. 100% pure veg, full of masti and full of flavour. Good food, good mood.';

export interface Combo {
  name: string;
  items: string;
  price: number;
  image: string;
}

export const combos: Combo[] = [
  { name: "Bachelor's Burger", items: 'Burger + Cold Drink + Fries', price: 99, image: '/dishes/burger.webp' },
  { name: 'Paneer Burger', items: 'Burger + Cold Drink + Fries', price: 119, image: '/dishes/burger.webp' },
  { name: 'Cheese Slice Paneer', items: 'Burger + Cold Drink + Fries', price: 139, image: '/dishes/burger.webp' },
  { name: 'Cheese Bomb', items: 'Burger + Cold Drink + Fries', price: 149, image: '/dishes/burger.webp' },
  { name: "Bachelor's Pizza", items: 'Simply Pizza + Bachelor Burger + Cold Drink (250 ml) + Fries', price: 239, image: '/dishes/pizza.webp' },
  { name: 'Lajawab', items: 'Reg. Special Pizza + emc² / Paneer Burger + Cold Drink (750 ml) + Fries', price: 329, image: '/dishes/pizza.webp' },
  { name: "Couple's", items: 'Med. Special Pizza + 2 Paneer Burger + 2 Cold Drink + 2 Fries', price: 579, image: '/dishes/pizza.webp' },
];
