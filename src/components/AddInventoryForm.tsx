import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Card, Text, TextInput, Button, HelperText } from 'react-native-paper';
import { Medicine, InventoryRequest } from '../types';

interface Props {
  medicine: Medicine;
  onSave: (data: InventoryRequest) => void;
  onCancel: () => void;
  loading: boolean;
}

export const AddInventoryForm: React.FC<Props> = ({ medicine, onSave, onCancel, loading }) => {
  const [quantity, setQuantity] = useState('1');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Varsayılan: Bugün

  const handleSave = () => {
    // Basit Validasyon
    if (parseInt(quantity) <= 0) {
      Alert.alert("Hata", "Adet 0'dan büyük olmalı.");
      return;
    }
    // Tarih formatı basit kontrol (Regex eklenebilir)
    if (!date.includes('-')) {
        Alert.alert("Hata", "Tarih formatı YYYY-MM-DD olmalı");
        return;
    }

    onSave({
      barcode: medicine.barcode,
      quantity: parseInt(quantity),
      expirationDate: date,
    });
  };

  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={medicine.name} subtitle={`Barkod: ${medicine.barcode}`} />
        <Card.Content>
            <Text variant="bodyMedium" style={styles.desc}>{medicine.description || "Açıklama yok"}</Text>
            
            <TextInput
                mode="outlined"
                label="Adet (Kutu Sayısı)"
                keyboardType="numeric"
                value={quantity}
                onChangeText={setQuantity}
                style={styles.input}
            />

            <TextInput
                mode="outlined"
                label="Son Kullanma Tarihi (YYYY-MM-DD)"
                value={date}
                onChangeText={setDate}
                placeholder="2025-12-30"
                style={styles.input}
            />
            <HelperText type="info">Format: Yıl-Ay-Gün</HelperText>

        </Card.Content>
        <Card.Actions style={styles.actions}>
            <Button onPress={onCancel} mode="text" disabled={loading}>İptal</Button>
            <Button onPress={handleSave} mode="contained" loading={loading} disabled={loading}>
                Kaydet
            </Button>
        </Card.Actions>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, flex: 1, justifyContent: 'center' },
  card: { padding: 10 },
  desc: { marginBottom: 15 },
  input: { marginBottom: 10 },
  actions: { justifyContent: 'flex-end', marginTop: 10 }
});