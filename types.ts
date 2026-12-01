export type RootStackParamList = {
  Login: undefined;
  Registry: undefined;
  Home: undefined;
  CreateItem: undefined;
  ItemDetail: { itemId: string };
};

export interface ItemLocation {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface ItemContact {
  id?: string;
  name: string;
  phone?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  completed: boolean;
  createdAt: number;
  imageUri?: string; // foto del producto
  location?: ItemLocation; // comercio donde comprarlo
  contact?: ItemContact; // proveedor
  calendarEventId?: string; // recordatorio en el calendario
}

export type NewGroceryItem = Omit<GroceryItem, 'id' | 'completed' | 'createdAt'>;

export type PermissionStatus = 'idle' | 'granted' | 'denied' | 'loading';

export interface Reminder {
  id: string;
  title: string;
  description: string;
  scheduledDate: number;
  notificationId: string | null;
  completed: boolean;
  createdAt: number;
}

export interface NewReminder {
  title: string;
  description: string;
  scheduledDate: Date;
}