import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Alert, Platform } from 'react-native';
import { Card, Chip, Avatar, IconButton } from 'react-native-paper'; // IconButton ekledik
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker'; // Saat seçici

import { fetchUserInventory, InventoryItem } from '../services/api';
import { scheduleMedicineReminder } from '../services/notifications'; // Servisimizi ekledik

export const InventoryScreen = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Saat Seçimi için State'ler
  const [showPicker, setShowPicker] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchUserInventory();
      setInventory(data);
    } catch (error) {
      console.error("Liste çekilemedi", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );


  const handleTimeConfirm = async (event: any, date?: Date) => {
    // Android'de kullanıcı iptal ederse veya seçim biterse 'dismissed' döner
    if (event.type === 'dismissed') {
      setShowPicker(false);
      return;
    }

    // Android'de 'set' olduğunda veya iOS'ta seçim yapıldığında
    if (date && selectedItem) {
      setShowPicker(false); // Picker'ı kapat

      const hour = date.getHours();
      const minute = date.getMinutes();

      // Küçük bir kontrol: Eğer seçilen saat şu anki zamana çok yakınsa
      // DatePicker bazen saniye farkıyla geçmiş algılayabilir.
      // Ancak "Günlük" (Daily) kurduğumuz için sorun olmamalı.

      try {
        await scheduleMedicineReminder(selectedItem.medicine.name, hour, minute);
        
        // Kullanıcıya bilgi ver (Sıfır ekleyerek formatla: 09:05 gibi)
        const formattedHour = hour < 10 ? `0${hour}` : hour;
        const formattedMinute = minute < 10 ? `0${minute}` : minute;

        Alert.alert(
          "Hatırlatıcı Kuruldu ⏰", 
          `${selectedItem.medicine.name} için her gün ${formattedHour}:${formattedMinute} saatine alarm kuruldu.`
        );
      } catch (error) {
        Alert.alert("Hata", "Bildirim kurulamadı.");
      } finally {
        setSelectedItem(null);
      }
    }
  };
  

  // Zil butonuna basınca
  const onReminderPress = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowPicker(true);
  };

  const renderItem = ({ item }: { item: InventoryItem }) => (
    <Card style={styles.card}>
      <Card.Title
        title={item.medicine.name}
        subtitle={`SKT: ${item.expirationDate}`}
        left={(props) => <Avatar.Icon {...props} icon="pill" />}
        right={(props) => (
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Chip style={{marginRight: 5}}>{item.quantity} Adet</Chip>
            {/* Bildirim Butonu */}
            <IconButton 
              icon="bell-ring" 
              iconColor="#6200ee"
              onPress={() => onReminderPress(item)} 
            />
          </View>
        )}
      />
    </Card>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={inventory}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
      />

      {/* Saat Seçici Modalı */}
      {showPicker && (
        <DateTimePicker
          value={new Date()}
          mode="time"
          is24Hour={true}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeConfirm}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  listContent: { padding: 10 },
  card: { marginBottom: 10 },
});