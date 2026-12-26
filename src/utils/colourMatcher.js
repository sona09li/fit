export const colourOptions = [
  { name: 'Terracotta', hex: '#C76B48' }, { name: 'Marigold', hex: '#E9AD36' }, { name: 'Wine', hex: '#702D43' },
  { name: 'Sage', hex: '#A8B69A' }, { name: 'Blush', hex: '#F3D5D4' }, { name: 'Cream', hex: '#FFF7EB' },
  { name: 'Black', hex: '#242322' }, { name: 'Indigo', hex: '#345179' }, { name: 'White', hex: '#FFFFFF' },
];

const palettes = {
  Terracotta: [['Sage', 'Cream'], ['Indigo', 'White'], ['Blush', 'Wine']], Marigold: [['White', 'Sage'], ['Indigo', 'Cream'], ['Wine', 'Cream']],
  Wine: [['Cream', 'Gold'], ['Blush', 'White'], ['Sage', 'Cream']], Sage: [['Cream', 'Terracotta'], ['Wine', 'Blush'], ['White', 'Marigold']],
  Blush: [['White', 'Wine'], ['Sage', 'Cream'], ['Indigo', 'Cream']], Cream: [['Wine', 'Gold'], ['Sage', 'Terracotta'], ['Indigo', 'Marigold']],
  Black: [['Gold', 'Cream'], ['Blush', 'White'], ['Sage', 'Cream']], Indigo: [['White', 'Marigold'], ['Cream', 'Terracotta'], ['Blush', 'Sage']],
  White: [['Pink', 'White'], ['Yellow', 'White'], ['Blue', 'White']],
};

export function getPalettes(colour) {
  const raw = palettes[colour] || palettes.Terracotta;
  return raw.map((colours, index) => ({
    title: ['Complementary', 'Contrast', 'Easy neutrals'][index], colours,
    hexes: colours.map((name) => colourOptions.find((option) => option.name.toLowerCase() === name.toLowerCase())?.hex || ({ Gold: '#D5AA50', Pink: '#E7A8B4', Yellow: '#E9AD36', Blue: '#527EA8' }[name] || '#fff7eb')),
  }));
}