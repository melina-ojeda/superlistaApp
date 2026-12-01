import { useLayoutEffect, useState } from 'react';
import { FlatList, Image, Linking, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Card, Checkbox, IconButton, Text } from 'react-native-paper';

import { NewReminder } from '../../types';
import AddItemButton from '../components/AddItemButton';
import ReminderModal from '../components/ReminderModal';
import StatsBar from '../components/StatsBar';
import { useNotifications } from '../hooks/useNotifications';
import { useGroceryStore } from '../store/useGroceryStore';

export default function HomeScreen({ navigation }: any) {
  const [reminderModalVisible, setReminderModalVisible] = useState(false);

  // Estado global (Zustand): lectura con selectores
  const items = useGroceryStore((s) => s.items);
  const toggleItem = useGroceryStore((s) => s.toggleItem);
  const deleteItem = useGroceryStore((s) => s.deleteItem);
  const clearPurchased = useGroceryStore((s) => s.clearPurchased);

  const { addReminder } = useNotifications();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="bell-outline"
          iconColor="#FFF"
          size={24}
          onPress={() => setReminderModalVisible(true)}
        />
      ),
    });
  }, [navigation]);

  const handleSaveReminder = async (data: NewReminder) => {
    await addReminder(data);
  };

  const openMap = (lat: number, lng: number) =>
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);

  const hasPurchasedItems = items.some((item) => item.completed);

  return (
    <View style={styles.container}>
      <StatsBar items={items} />

      {hasPurchasedItems && (
        <TouchableOpacity style={styles.clearBtn} onPress={clearPurchased} activeOpacity={0.7}>
          <Text style={styles.clearBtnText}>Limpiar productos comprados</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Presiona &apos;+&apos; para agregar un producto</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card} onPress={() => navigation.navigate('ItemDetail', { itemId: item.id })}>
            <View style={styles.row}>
              <Checkbox
                status={item.completed ? 'checked' : 'unchecked'}
                color="#8A2BE2"
                onPress={() => toggleItem(item.id)}
              />

              {item.imageUri ? <Image source={{ uri: item.imageUri }} style={styles.thumb} /> : null}

              <View style={styles.info}>
                <Text style={[styles.title, item.completed && styles.titleCompleted]}>{item.name}</Text>

                {item.location ? (
                  <TouchableOpacity onPress={() => openMap(item.location!.latitude, item.location!.longitude)}>
                    <Text style={styles.meta} numberOfLines={1}>
                      📍{' '}
                      {item.location.address ??
                        `${item.location.latitude.toFixed(4)}, ${item.location.longitude.toFixed(4)}`}
                    </Text>
                  </TouchableOpacity>
                ) : null}

                {item.contact ? (
                  <Text style={styles.meta} numberOfLines={1}>
                    👤 {item.contact.name}
                  </Text>
                ) : null}

                {item.calendarEventId ? <Text style={styles.meta}>📅 Recordatorio en el calendario</Text> : null}
              </View>

              <IconButton
                icon="delete-outline"
                iconColor="#D32F2F"
                size={24}
                onPress={() => deleteItem(item.id)}
              />
            </View>
          </Card>
        )}
      />

      <View style={styles.fabContainer}>
        <AddItemButton onPress={() => navigation.navigate('CreateItem')} />
      </View>

      <ReminderModal
        visible={reminderModalVisible}
        onClose={() => setReminderModalVisible(false)}
        onSave={handleSaveReminder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  clearBtn: { alignSelf: 'flex-end', marginRight: 16, marginBottom: 8 },
  clearBtnText: { color: '#8A2BE2', fontSize: 14, fontWeight: '600' },
  listContent: { padding: 16, paddingBottom: 80 },
  card: { marginBottom: 10, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6 },
  thumb: { width: 52, height: 52, borderRadius: 8, marginLeft: 4, backgroundColor: '#EEE' },
  info: { flex: 1, marginLeft: 10 },
  title: { fontSize: 16, color: '#000' },
  titleCompleted: { textDecorationLine: 'line-through', color: '#888' },
  meta: { fontSize: 12, color: '#666', marginTop: 2 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#666' },
  fabContainer: { position: 'absolute', bottom: 24, right: 24 },
});