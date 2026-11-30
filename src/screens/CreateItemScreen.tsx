import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { ItemContact, ItemLocation, RootStackParamList } from '../../types';
import { createShoppingEvent, getCurrentPlace, pickContact, pickFromGallery, takePhoto } from '../services/device';
import { useGroceryStore } from '../store/useGroceryStore';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateItem'>;

const hoursFromNow = (h: number) => () => new Date(Date.now() + h * 3600 * 1000);
const tomorrowAt9 = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
};
const REMINDER_OPTIONS = [
  { label: 'En 1 hora', getDate: hoursFromNow(1) },
  { label: 'Mañana 9:00', getDate: tomorrowAt9 },
  { label: 'En 3 días', getDate: hoursFromNow(72) },
];

export default function CreateItemScreen({ navigation }: Props) {
  const addItem = useGroceryStore().addItem;

  const [text, setText] = useState('');
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [location, setLocation] = useState<ItemLocation | undefined>();
  const [contact, setContact] = useState<ItemContact | undefined>();
  const [reminderIdx, setReminderIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const choosePhoto = () => {
    const fromCamera = async () => setImageUri((await takePhoto()) ?? imageUri);
    const fromGallery = async () => setImageUri((await pickFromGallery()) ?? imageUri);

    Alert.alert('Foto del producto', 'Elegí una opción', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Tomar foto', onPress: fromCamera },
      { text: 'Galería', onPress: fromGallery },
    ]);
  };

  const handleLocation = async () => {
    const place = await getCurrentPlace();
    if (place) setLocation(place);
  };

  const handleContact = async () => {
    const c = await pickContact();
    if (c) setContact(c);
  };

  const handleAdd = async () => {
    if (!text.trim() || saving) return;
    setSaving(true);

    let calendarEventId: string | undefined;
    if (reminderIdx !== null) {
      const id = await createShoppingEvent(
        text.trim(),
        REMINDER_OPTIONS[reminderIdx].getDate(),
        [location?.address, contact && `Proveedor: ${contact.name}`].filter(Boolean).join(' · ')
      );
      if (id) calendarEventId = id;
    }

    addItem({ name: text, imageUri, location, contact, calendarEventId });
    Keyboard.dismiss();
    setSaving(false);
    navigation.goBack();
  };

  const canSave = !!text.trim() && !saving;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Agrega un item</Text>
        <Text style={styles.subtitle}>¿Qué te falta comprar?</Text>

        <TextInput
          style={styles.input}
          placeholder="Escribí el nombre del producto"
          placeholderTextColor="#8E8E93"
          value={text}
          onChangeText={setText}
          maxLength={200}
          selectionColor="#8A2BE2"
          autoFocus
        />

        {/* Foto */}
        <Text style={styles.sectionLabel}>Foto</Text>
        <TouchableOpacity style={styles.photoBox} onPress={choosePhoto} activeOpacity={0.8}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.photo} />
          ) : (
            <Text style={styles.photoPlaceholder}>Tomar foto o elegir de la galería</Text>
          )}
        </TouchableOpacity>

        {/* Ubicación */}
        <Text style={styles.sectionLabel}>Comercio</Text>
        <TouchableOpacity style={styles.optionBtn} onPress={handleLocation}>
          <Text style={styles.optionText}>
            {' '}
            {location
              ? location.address ?? `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
              : 'Usar mi ubicación actual'}
          </Text>
        </TouchableOpacity>

        {/* Contacto */}
        <Text style={styles.sectionLabel}>Proveedor</Text>
        <TouchableOpacity style={styles.optionBtn} onPress={handleContact}>
          <Text style={styles.optionText}>
            {contact ? `${contact.name}${contact.phone ? ` · ${contact.phone}` : ''}` : 'Elegir de mis contactos'}
          </Text>
        </TouchableOpacity>

        {/* Calendario */}
        <Text style={styles.sectionLabel}>Recordatorio en el calendario</Text>
        <View style={styles.chips}>
          {REMINDER_OPTIONS.map((opt, i) => (
            <TouchableOpacity
              key={opt.label}
              style={[styles.chip, reminderIdx === i && styles.chipActive]}
              onPress={() => setReminderIdx(reminderIdx === i ? null : i)}
            >
              <Text style={[styles.chipText, reminderIdx === i && styles.chipTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addBtn, !canSave && styles.addBtnDisabled]}
            onPress={handleAdd}
            disabled={!canSave}
          >
            <Text style={styles.addText}>{saving ? 'Guardando…' : 'Agregar'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 22, fontWeight: '700', color: '#000', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 14,
    color: '#000',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: '#444', marginTop: 20, marginBottom: 8 },
  photoBox: {
    height: 160,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { color: '#666', fontSize: 14 },
  optionBtn: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  optionText: { color: '#222', fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#EEEEEE',
  },
  chipActive: { backgroundColor: '#8A2BE2' },
  chipText: { color: '#444', fontSize: 14 },
  chipTextActive: { color: '#FFF', fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 32 },
  cancelBtn: { flex: 1, backgroundColor: '#EEEEEE', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  cancelText: { color: '#666', fontSize: 16, fontWeight: '600' },
  addBtn: { flex: 2, backgroundColor: '#8A2BE2', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  addBtnDisabled: { backgroundColor: '#B388FF', opacity: 0.6 },
  addText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});