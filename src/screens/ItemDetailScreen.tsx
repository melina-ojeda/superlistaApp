import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RootStackParamList } from '../../types';
import { getShoppingEventDate } from '../services/device';
import { useGroceryStore } from '../store/useGroceryStore';

type Props = NativeStackScreenProps<RootStackParamList, 'ItemDetail'>;

const formatDate = (d: Date) =>
    `${d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}, ` +
    `${d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`;

export default function ItemDetailScreen({ route, navigation }: Props) {
    const { itemId } = route.params;

    const item = useGroceryStore((s) => s.items.find((i) => i.id === itemId));
    const toggleItem = useGroceryStore((s) => s.toggleItem);
    const deleteItem = useGroceryStore((s) => s.deleteItem);

    const [eventDate, setEventDate] = useState<Date | null>(null);

    useEffect(() => {
        if (!item?.calendarEventId) return;
        let active = true;
        getShoppingEventDate(item.calendarEventId).then((d) => {
            if (active) setEventDate(d);
        });
        return () => {
            active = false;
        };
    }, [item?.calendarEventId]);

    if (!item) {
        return (
            <View style={styles.center}>
                <Text style={styles.empty}>Este producto ya no existe.</Text>
            </View>
        );
    }

    const openMap = () => {
        if (!item.location) return;
        Linking.openURL(
            `https://www.google.com/maps/search/?api=1&query=${item.location.latitude},${item.location.longitude}`
        );
    };

    const callContact = () => {
        if (item.contact?.phone) Linking.openURL(`tel:${item.contact.phone}`);
    };

    const handleDelete = () => {
        Alert.alert('Eliminar producto', `¿Querés eliminar "${item.name}"?`, [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Eliminar',
                style: 'destructive',
                onPress: () => {
                    navigation.goBack();
                    deleteItem(item.id);
                },
            },
        ]);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Encabezado */}
            <Text style={[styles.name, item.completed && styles.nameDone]}>{item.name}</Text>
            <View style={[styles.badge, item.completed ? styles.badgeDone : styles.badgePending]}>
                <Text style={[styles.badgeText, item.completed ? styles.badgeTextDone : styles.badgeTextPending]}>
                    {item.completed ? 'Comprado' : 'Pendiente'}
                </Text>
            </View>

            {/* Foto */}
            <Text style={styles.sectionLabel}>Foto</Text>
            {item.imageUri ? (
                <Image source={{ uri: item.imageUri }} style={styles.photo} />
            ) : (
                <View style={styles.card}>
                    <Text style={styles.muted}>Sin foto</Text>
                </View>
            )}

            {/* Comercio */}
            <Text style={styles.sectionLabel}>Comercio</Text>
            <View style={styles.card}>
                {item.location ? (
                    <>
                        <Text style={styles.value}>{item.location.address || 'Dirección no disponible'}</Text>
                        <Text style={styles.muted}>
                            {item.location.latitude.toFixed(5)}, {item.location.longitude.toFixed(5)}
                        </Text>
                        <TouchableOpacity style={styles.actionBtn} onPress={openMap}>
                            <Text style={styles.actionText}>Abrir en el mapa</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <Text style={styles.muted}>Sin ubicación</Text>
                )}
            </View>

            {/* Proveedor */}
            <Text style={styles.sectionLabel}>Proveedor</Text>
            <View style={styles.card}>
                {item.contact ? (
                    <>
                        <Text style={styles.value}>{item.contact.name}</Text>
                        {item.contact.phone ? <Text style={styles.muted}>{item.contact.phone}</Text> : null}
                        {item.contact.phone ? (
                            <TouchableOpacity style={styles.actionBtn} onPress={callContact}>
                                <Text style={styles.actionText}>Llamar</Text>
                            </TouchableOpacity>
                        ) : null}
                    </>
                ) : (
                    <Text style={styles.muted}>Sin proveedor</Text>
                )}
            </View>

            {/* Calendario */}
            <Text style={styles.sectionLabel}>Recordatorio</Text>
            <View style={styles.card}>
                {item.calendarEventId ? (
                    <>
                        <Text style={styles.value}>Evento en el calendario</Text>
                        <Text style={styles.muted}>
                            {eventDate ? formatDate(eventDate) : 'No se pudo leer la fecha del evento'}
                        </Text>
                    </>
                ) : (
                    <Text style={styles.muted}>Sin recordatorio</Text>
                )}
            </View>

            {/* Acciones */}
            <View style={styles.actions}>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => toggleItem(item.id)}>
                    <Text style={styles.primaryText}>{item.completed ? 'Marcar como pendiente' : 'Marcar como comprado'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                    <Text style={styles.deleteText}>Eliminar</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F5F5F5' },
    content: { padding: 20, paddingBottom: 48 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F5F5' },
    empty: { color: '#666', fontSize: 16 },
    name: { fontSize: 24, fontWeight: '700', color: '#000' },
    nameDone: { textDecorationLine: 'line-through', color: '#888' },
    badge: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 12, borderRadius: 12, marginTop: 8 },
    badgePending: { backgroundColor: '#FBE9E7' },
    badgeDone: { backgroundColor: '#E8F5E9' },
    badgeText: { fontSize: 12, fontWeight: '700' },
    badgeTextPending: { color: '#f4511e' },
    badgeTextDone: { color: '#2E7D32' },
    sectionLabel: { fontSize: 13, fontWeight: '700', color: '#444', marginTop: 22, marginBottom: 8 },
    photo: { width: '100%', aspectRatio: 1, borderRadius: 12, backgroundColor: '#EEE' },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    value: { fontSize: 16, color: '#000' },
    muted: { fontSize: 14, color: '#666', marginTop: 2 },
    actionBtn: {
        alignSelf: 'flex-start',
        marginTop: 10,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: '#8A2BE2',
    },
    actionText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
    actions: { marginTop: 32, gap: 12 },
    primaryBtn: { backgroundColor: '#8A2BE2', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    primaryText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    deleteBtn: { backgroundColor: '#EEEEEE', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
    deleteText: { color: '#D32F2F', fontSize: 16, fontWeight: '600' },
});