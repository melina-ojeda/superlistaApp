/* eslint-disable import/no-unresolved */
/* eslint-disable import/namespace */
import * as Calendar from 'expo-calendar/legacy';
import * as Contacts from 'expo-contacts/legacy';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Alert } from 'react-native';
import { ItemContact, ItemLocation } from '../../types';
import { ensurePermission } from './permissions';

// ── Imagen (cámara / galería) ───────────────────────────────────────────────
async function persistImage(uri: string): Promise<string> {
    try {
        if (!FileSystem.documentDirectory) return uri;
        const dest = `${FileSystem.documentDirectory}item-${Date.now()}.jpg`;
        await FileSystem.copyAsync({ from: uri, to: dest });
        return dest;
    } catch {
        return uri;
    }
}

export async function takePhoto(): Promise<string | null> {
    const ok = await ensurePermission(
        { get: ImagePicker.getCameraPermissionsAsync, request: ImagePicker.requestCameraPermissionsAsync },
        'la cámara',
        'Podés elegir una foto desde la galería.'
    );
    if (!ok) return null;
    const res = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    return res.canceled ? null : persistImage(res.assets[0].uri);
}

export async function pickFromGallery(): Promise<string | null> {
    const ok = await ensurePermission(
        {
            get: ImagePicker.getMediaLibraryPermissionsAsync,
            request: ImagePicker.requestMediaLibraryPermissionsAsync,
        },
        'la galería',
        'Podés sacar una foto con la cámara.'
    );
    if (!ok) return null;
    const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
    });
    return res.canceled ? null : persistImage(res.assets[0].uri);
}

// ── Ubicación ───────────────────────────────────────────────────────────────
export async function getCurrentPlace(): Promise<ItemLocation | null> {
    const ok = await ensurePermission(
        { get: Location.getForegroundPermissionsAsync, request: Location.requestForegroundPermissionsAsync },
        'la ubicación',
        'Podés guardar el producto sin indicar el comercio.'
    );
    if (!ok) return null;

    try {
        const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const { latitude, longitude } = pos.coords;
        let address: string | undefined;
        try {
            const [a] = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (a) {
                address = [[a.street, a.streetNumber].filter(Boolean).join(' '), a.city]
                    .filter(Boolean)
                    .join(', ');
            }
        } catch {
            // sin dirección aproximada: coordenadas
        }
        return { latitude, longitude, address };
    } catch {
        Alert.alert('Ubicación no disponible', 'No pudimos obtener tu ubicación. Revisá que el GPS esté activo.');
        return null;
    }
}

// ── Contactos ───────────────────────────────────────────────────────────────
export async function pickContact(): Promise<ItemContact | null> {
    try {
        const ok = await ensurePermission(
            { get: Contacts.getPermissionsAsync, request: Contacts.requestPermissionsAsync },
            'los contactos',
            'Podés guardar el producto sin proveedor.'
        );
        if (!ok) return null;

        const c = await Contacts.presentContactPickerAsync();
        if (!c) return null;
        const name = c.name || [c.firstName, c.lastName].filter(Boolean).join(' ') || 'Sin nombre';
        return { id: c.id, name, phone: c.phoneNumbers?.[0]?.number };
    } catch (e: any) {
        console.log('[Contactos] error:', e);
        Alert.alert('No pudimos abrir tus contactos', 'Probá de nuevo en unos segundos.');
        return null;
    }
}

// ── Calendario ──────────────────────────────────────────────────────────────
export async function createShoppingEvent(
    title: string,
    startDate: Date,
    notes?: string
): Promise<string | null> {
    try {
        const ok = await ensurePermission(
            { get: Calendar.getCalendarPermissionsAsync, request: Calendar.requestCalendarPermissionsAsync },
            'el calendario',
            'El producto se guardará sin recordatorio en el calendario.'
        );
        if (!ok) return null;

        const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
        const target = calendars.find((c) => c.allowsModifications);
        if (!target) {
            Alert.alert('Sin calendario', 'No hay un calendario editable en el dispositivo.');
            return null;
        }

        return await Calendar.createEventAsync(target.id, {
            title: `🛒 Comprar: ${title}`,
            startDate,
            endDate: new Date(startDate.getTime() + 30 * 60 * 1000),
            notes,
            alarms: [{ relativeOffset: -10 }],
        });
    } catch (e) {
        console.log('[Calendario] error:', e);
        Alert.alert('Error', 'No se pudo crear el evento en el calendario.');
        return null;
    }
}

export async function getShoppingEventDate(eventId: string): Promise<Date | null> {
    try {
        const event = await Calendar.getEventAsync(eventId);
        return event?.startDate ? new Date(event.startDate) : null;
    } catch (e) {
        console.log('[Calendario] no se pudo leer el evento:', e);
        return null;
    }
}