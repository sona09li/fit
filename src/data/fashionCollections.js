const indoBihariCover = '/assets/models/indo-bihari-cover.jpg';
const westernCover = '/assets/models/western-cover.jpg';
const fusionCover = '/assets/models/indo-bihari-look-3.jpg';

export const fashionCollections = [
  {
    id: 'indo-bihari',
    name: 'Indo-Bihari',
    subtitle: 'Heritage, worn your way.',
    description: 'Madhubani-inspired details, handloom textures and festive silhouettes meet the everyday. Rooted in Bihar, made for now.',
    palette: ['#702D43', '#C76B48', '#E9AD36', '#FFF7EB'],
    image: indoBihariCover,
    looks: [
      { name: 'The Madhubani drape', model: 'Aanya', outfit: 'Ivory handloom saree · Madhubani border', image: indoBihariCover },
      { name: 'Everyday in indigo', model: 'Meera', outfit: 'Ivory cotton kurti · straight trousers · delicate embroidery', image: '/assets/models/indo-bihari-look-2.jpg' },
      { name: 'Shaadi, with soul', model: 'Ira', outfit: 'Marigold ethnic skirt · heirloom-style jewellery', image: '/assets/models/indo-bihari-look-3.jpg' },
    ],
    categories: ['Madhubani-inspired', 'Bihari sarees', 'Cotton kurtis', 'Ethnic suits', 'Dupatta pairings', 'Lehengas', 'Traditional jewellery', 'Festive', 'Wedding', 'Indo-Western'],
  },
  {
    id: 'western',
    name: 'Western',
    subtitle: 'The city is your runway.',
    description: 'Easy denim, sharp tailoring and playful proportions for college days, late plans and everything in between.',
    palette: ['#345179', '#A8B69A', '#F3D5D4', '#242322'],
    image: westernCover,
    looks: [
      { name: 'Off-duty uniform', model: 'Kavya', outfit: 'Oversized white shirt · wide-leg denim', image: westernCover },
      { name: 'Marigold after hours', model: 'Ira', outfit: 'Marigold pleated skirt · sleeveless cropped top', image: '/assets/models/indo-bihari-look-3.jpg' },
      { name: 'Everyday ivory', model: 'Meera', outfit: 'Longline ivory shirt · relaxed trousers', image: '/assets/models/indo-bihari-look-2.jpg' },
    ],
    categories: ['Crop tops', 'Jeans', 'Wide-leg trousers', 'Dresses', 'Skirts', 'Co-ord sets', 'Oversized shirts', 'Blazers', 'Casual', 'Party', 'College', 'Streetwear'],
  },
  {
    id: 'indo-western',
    name: 'Indo-Western Fusion',
    subtitle: 'Two worlds. One very you.',
    description: 'A modern blouse with a classic drape, a crop top with an heirloom skirt, and the unexpected pairings that feel completely yours.',
    palette: ['#C76B48', '#702D43', '#A8B69A', '#FFF7EB'],
    image: fusionCover,
    looks: [
      { name: 'Tradition, remixed', model: 'Ira', outfit: 'Marigold ethnic skirt · modern crop top', image: fusionCover },
      { name: 'A dupatta in the city', model: 'Meera', outfit: 'Ivory cotton tunic · relaxed trousers · modern layering', image: '/assets/models/indo-bihari-look-2.jpg' },
      { name: 'The new drape', model: 'Aanya', outfit: 'Soft ivory saree · sculptural modern blouse', image: indoBihariCover },
    ],
    categories: ['Kurti with jeans', 'Saree with modern blouse', 'Ethnic skirt with crop top', 'Dupatta with western fits', 'Fusion dresses', 'Contemporary festive'],
  },
];

export const demoColourCombinations = [
  { name: 'Maroon + Beige', colours: ['#702D43', '#E8DCC5'], note: 'Grounded, with a little glow' },
  { name: 'Pink + White', colours: ['#F3D5D4', '#FFFEFA'], note: 'Soft and bright' },
  { name: 'Yellow + White', colours: ['#E9AD36', '#FFFEFA'], note: 'A little sunshine' },
  { name: 'Green + Cream', colours: ['#718769', '#FFF7EB'], note: 'Easy, earthy balance' },
  { name: 'Black + Gold', colours: ['#242322', '#D5AA50'], note: 'Quietly dressed up' },
  { name: 'Blue + White', colours: ['#527EA8', '#FFFEFA'], note: 'A classic that travels' },
];
