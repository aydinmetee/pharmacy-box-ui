import React, { useState } from 'react';
import { 
  View, 
  StyleSheet, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  TouchableWithoutFeedback, 
  Keyboard 
} from 'react-native';
import { Card, Text, TextInput, Button, HelperText, SegmentedButtons } from 'react-native-paper';
import { Medicine, InventoryRequest, UnitType } from '../types';

interface Props {
  medicine: Medicine;
  onSave: (data: InventoryRequest) => void;
  onCancel: () => void;
  loading: boolean;
}

export const AddInventoryForm: React.FC<Props> = ({ medicine, onSave, onCancel, loading }) => {
  const [quantity, setQuantity] = useState('1');
  const [unitType, setUnitType] = useState<UnitType>('BOX');
  const [expMonth, setExpMonth] = useState('');
  const [expYear, setExpYear] = useState('');

  const handleSave = () => {
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      Alert.alert("Hata", "Adet en az 1 olmalıdır.");
      return;
    }

    const month = parseInt(expMonth);
    const year = parseInt(expYear);

    if (!month || month < 1 || month > 12) {
      Alert.alert("Hata", "Geçersiz Ay.");
      return;
    }
    if (!year || year < 2024 || year > 2100) {
      Alert.alert("Hata", "Geçersiz Yıl.");
      return;
    }

    const formattedMonth = month < 10 ? `0${month}` : month;
    const finalDate = `${year}-${formattedMonth}-28`; 

    onSave({
      barcode: medicine.barcode,
      quantity: qty,
      unitType: unitType,
      expirationDate: finalDate,
    });
  };

  const handleMonthChange = (text: string) => {
    setExpMonth(text);
  };

  return (
    // 1. Klavye açılınca ekranı itmesi için sarmalayıcı
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardView}
    >
      {/* 2. Klavyeyi kapatmak için boşluğa tıklama özelliği */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.innerContainer}>
          
          {/* 3. Küçük ekranlarda kaydırma özelliği */}
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <Card style={styles.card}>
              <Card.Title title={medicine.name} subtitle={`Barkod: ${medicine.barcode}`} />
              <Card.Content>
                  
                  {/* BİRİM SEÇİMİ */}
                  <SegmentedButtons
                    value={unitType}
                    onValueChange={(val) => setUnitType(val as UnitType)}
                    style={{ marginBottom: 15 }}
                    buttons={[
                      { value: 'BOX', label: 'Kutu' },
                      { value: 'PIECE', label: 'Adet/Tane' },
                    ]}
                  />

                  {/* ADET GİRİŞİ */}
                  <TextInput
                      mode="outlined"
                      label={unitType === 'BOX' ? "Kutu Sayısı" : "Adet Sayısı"}
                      value={quantity}
                      onChangeText={setQuantity}
                      keyboardType="number-pad"
                      style={styles.input}
                  />

                  {/* TARİH GİRİŞİ */}
                  <Text variant="bodyMedium" style={{marginBottom: 5, marginTop: 10}}>Son Kullanma Tarihi (Ay / Yıl)</Text>
                  
                  <View style={styles.dateRow}>
                      <TextInput
                          mode="outlined"
                          label="Ay"
                          placeholder="AA"
                          value={expMonth}
                          onChangeText={handleMonthChange}
                          keyboardType="number-pad"
                          maxLength={2}
                          style={[styles.input, styles.dateInput]}
                      />
                      
                      <Text style={styles.slash}>/</Text>

                      <TextInput
                          mode="outlined"
                          label="Yıl"
                          placeholder="YYYY"
                          value={expYear}
                          onChangeText={setExpYear}
                          keyboardType="number-pad"
                          maxLength={4}
                          style={[styles.input, styles.dateInput]}
                      />
                  </View>

              </Card.Content>
              <Card.Actions style={styles.actions}>
                  <Button onPress={onCancel} mode="text" textColor="gray" disabled={loading}>İptal</Button>
                  <Button onPress={handleSave} mode="contained" loading={loading} disabled={loading} contentStyle={{paddingHorizontal: 20}}>
                      Kaydet
                  </Button>
              </Card.Actions>
            </Card>
          </ScrollView>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  // Klavye yönetimi için stil güncellemeleri
  keyboardView: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: { padding: 5, backgroundColor: 'white', elevation: 4 },
  input: { backgroundColor: 'white' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateInput: { flex: 1 },
  slash: { fontSize: 24, marginHorizontal: 10, color: '#888' },
  actions: { justifyContent: 'flex-end', marginTop: 15, paddingRight: 15 }
});