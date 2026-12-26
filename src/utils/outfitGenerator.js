import { getPalettes } from './colourMatcher.js';

const topCategories = ['Tops', 'Shirts', 'T-shirts', 'Kurtis', 'Dresses', 'Sarees', 'Lehengas'];
const bottomCategories = ['Jeans', 'Trousers', 'Skirts'];
const occasionKeywords = {
  College: ['T-shirts', 'Jeans', 'Tops', 'Kurtis'], Office: ['Shirts', 'Trousers', 'Kurtis', 'Tops'],
  Casual: ['T-shirts', 'Jeans', 'Tops'], Party: ['Dresses', 'Skirts', 'Tops'], Wedding: ['Sarees', 'Lehengas', 'Dresses'],
  Festival: ['Kurtis', 'Sarees', 'Lehengas', 'Dupattas'], 'Traditional Function': ['Kurtis', 'Sarees', 'Lehengas', 'Dupattas'],
  Travel: ['T-shirts', 'Jeans', 'Tops'], 'Date Night': ['Dresses', 'Tops', 'Skirts'],
};

function pick(items, preferred = []) {
  const choices = items.filter((item) => !preferred.length || preferred.includes(item.category));
  return choices.length ? choices[Math.floor(Math.random() * choices.length)] : undefined;
}

function normalizedColour(colour = '') {
  return ({ maroon: 'wine', green: 'sage', yellow: 'marigold', pink: 'blush', beige: 'cream' }[colour.toLowerCase()] || colour.toLowerCase());
}

export function generateOutfit(clothes, occasion) {
  const candidates = clothes.filter((item) => (occasionKeywords[occasion] || []).includes(item.category));
  const pool = candidates.length ? candidates : clothes;
  if (!pool.length) return null;
  const outfit = [];
  const upper = pick(pool, topCategories);
  if (!upper) return [];
  if (upper) outfit.push(upper);
  if (!['Dresses', 'Sarees', 'Lehengas'].includes(upper?.category)) {
    const bottoms = pool.filter((item) => bottomCategories.includes(item.category));
    const compatibleColours = new Set(getPalettes(upper.colour).flatMap((palette) => palette.colours).map(normalizedColour));
    const compatibleBottoms = bottoms.filter((item) => compatibleColours.has(normalizedColour(item.colour)));
    const lower = pick(compatibleBottoms.length ? compatibleBottoms : bottoms);
    if (lower && !outfit.includes(lower)) outfit.push(lower);
  }
  for (const category of ['Dupattas', 'Footwear', 'Accessories', 'Bags']) {
    if (Math.random() > 0.48) {
      const piece = pick(pool.filter((item) => !outfit.includes(item)), [category]);
      if (piece && piece.category === category) outfit.push(piece);
    }
  }
  return outfit;
}

export function styleNote(items, occasion) {
  const colours = [...new Set(items.map((item) => item.colour).filter(Boolean))];
  const palette = colours.length > 1 ? `${colours.slice(0, 2).join(' and ')}` : colours[0] || 'your chosen palette';
  return `A ${palette.toLowerCase()} palette for ${occasion.toLowerCase()}. Keep accessories simple and let the pieces do the talking.`;
}