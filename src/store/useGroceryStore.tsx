import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { GroceryItem, NewGroceryItem } from '../../types';

interface GroceryState {
    items: GroceryItem[];
    addItem: (data: NewGroceryItem) => void;
    updateItem: (id: string, patch: Partial<Omit<GroceryItem, 'id'>>) => void;
    toggleItem: (id: string) => void;
    deleteItem: (id: string) => void;
    clearPurchased: () => void;
}

export const useGroceryStore = create<GroceryState>()(
    persist(
        (set) => ({
            items: [],

            addItem: (data) => {
                const name = data.name.trim();
                if (!name) return;
                const newItem: GroceryItem = {
                    ...data,
                    name,
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    completed: false,
                    createdAt: Date.now(),
                };
                set((s) => ({ items: [newItem, ...s.items] }));
            },

            updateItem: (id, patch) =>
                set((s) => ({
                    items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
                })),

            toggleItem: (id) =>
                set((s) => ({
                    items: s.items.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
                })),

            deleteItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

            clearPurchased: () => set((s) => ({ items: s.items.filter((i) => !i.completed) })),
        }),
        {
            name: '@grocery_store',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);