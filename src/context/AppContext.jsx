import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { initialData, readStoredData, storageKeyForUser } from '../utils/storage.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, profile: accountProfile } = useAuth();
  const [data, setData] = useState(initialData);
  const [dataOwnerId, setDataOwnerId] = useState(null);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setData(initialData);
      setDataOwnerId(null);
      return;
    }
    const stored = readStoredData(user.id);
    setData({
      ...stored,
      profile: {
        ...stored.profile,
        name: accountProfile?.full_name || user.user_metadata?.full_name || stored.profile.name,
        email: user.email || '',
        styles: accountProfile?.fashion_interests || stored.profile.styles,
        colours: accountProfile?.favorite_colours || stored.profile.colours,
        avatar: accountProfile?.avatar_style || stored.profile.avatar,
      },
    });
    setDataOwnerId(user.id);
  }, [user?.id, accountProfile?.updated_at]);

  useEffect(() => {
    if (!user?.id || dataOwnerId !== user.id) return;
    try {
      localStorage.setItem(storageKeyForUser(user.id), JSON.stringify(data));
      setStorageError('');
    } catch {
      setStorageError('Your browser storage is full. Remove a few large photos or use smaller images to save new changes.');
    }
  }, [data, dataOwnerId, user?.id]);

  const value = useMemo(() => ({
    data,
    setData,
    storageError,
    dataReady: dataOwnerId === (user?.id || null),
    addClothes: (items) => setData((current) => ({ ...current, clothes: [...items, ...current.clothes] })),
    updateClothing: (id, patch) => setData((current) => ({ ...current, clothes: current.clothes.map((item) => item.id === id ? { ...item, ...patch } : item) })),
    removeClothing: (id) => setData((current) => ({ ...current, clothes: current.clothes.filter((item) => item.id !== id) })),
    toggleClothingFavourite: (id) => setData((current) => ({ ...current, clothes: current.clothes.map((item) => item.id === id ? { ...item, favourite: !item.favourite } : item) })),
    saveOutfit: (outfit) => {
      const savedOutfit = { ...outfit, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      setData((current) => ({ ...current, outfits: [savedOutfit, ...current.outfits] }));
      return savedOutfit.id;
    },
    removeOutfit: (id) => setData((current) => ({ ...current, outfits: current.outfits.filter((outfit) => outfit.id !== id), collections: current.collections.map((collection) => ({ ...collection, outfitIds: collection.outfitIds.filter((outfitId) => outfitId !== id) })) })),
    toggleOutfitFavourite: (id) => setData((current) => ({ ...current, outfits: current.outfits.map((outfit) => outfit.id === id ? { ...outfit, favourite: !outfit.favourite } : outfit) })),
    updateProfile: (profile) => setData((current) => ({ ...current, profile: { ...current.profile, ...profile } })),
  }), [data, dataOwnerId, storageError, user?.id]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}