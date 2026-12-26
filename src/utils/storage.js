export const STORAGE_KEY = 'fitcheck-data-v1';

export function storageKeyForUser(userId) {
  return `${STORAGE_KEY}:${encodeURIComponent(userId)}`;
}

export const defaultCollections = [
  { id: 'college', name: 'College Looks', outfitIds: [] },
  { id: 'traditional', name: 'Traditional Looks', outfitIds: [] },
  { id: 'wedding', name: 'Wedding Looks', outfitIds: [] },
  { id: 'western', name: 'Western Looks', outfitIds: [] },
  { id: 'festive', name: 'Festive Looks', outfitIds: [] },
  { id: 'travel', name: 'Travel Looks', outfitIds: [] },
  { id: 'favourites', name: 'My Favourite Outfits', outfitIds: [] },
];

export const initialData = {
  clothes: [],
  outfits: [],
  collections: defaultCollections,
  profile: {
    name: '',
    email: '',
    photo: '',
    styles: [],
    colours: [],
    avatar: 'classic',
  },
};

export function readStoredData(userId) {
  if (!userId) return initialData;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKeyForUser(userId)));
    if (!stored) return initialData;
    const profile = { ...initialData.profile, ...stored.profile };
    return { ...initialData, ...stored, profile };
  } catch {
    return initialData;
  }
}

export async function compressImage(file, maxDimension = 1200) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  const image = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const picture = new Image();
      picture.onload = () => resolve(picture);
      picture.onerror = () => reject(new Error('This image could not be opened.'));
      picture.src = reader.result;
    };
    reader.onerror = () => reject(new Error('This image could not be read.'));
    reader.readAsDataURL(file);
  });
  const ratio = Math.min(1, maxDimension / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * ratio);
  canvas.height = Math.round(image.height * ratio);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.78);
}