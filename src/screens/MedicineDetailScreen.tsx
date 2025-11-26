import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, Platform } from 'react-native';
import { Card, Text, Button, List, IconButton, Divider, FAB } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { scheduleMedicineReminder } from '../services/notifications';

// Navigasyon parametrelerini almak için
export const MedicineDetailScreen = ({ route }: any) => {
  const { item } = route.params; // InventoryScreen'den gelen ilaç verisi
  const [reminders, setReminders] = useState<any[]>([]); // Aktif alarmlar
  const [showPicker, setShowPicker] = useState(false);

  // Sayfa açılınca bu ilaç için kurulu alarmları bul
  useEffect(() => {
    loadActiveReminders();
  }, []);

  const loadActiveReminders = async () => {
    // Telefonun hafızasındaki tüm bildirimleri çek
    const all = await Notifications.getAllScheduledNotificationsAsync();
    // Sadece bu ilaca ait olanları filtrele (Title içinde ilaç adı geçiyor mu?)
    const related = all.filter(n => n.content.body?.includes(item.medicine.name));
    setReminders(related);
  };

  // Yeni Alarm Ekleme
  const handleAddReminder = async (event: any, date?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    
    if (date) {
      const hour = date.getHours();
      const minute = date.getMinutes();
      
      try {
        await scheduleMedicineReminder(item.medicine.name, hour, minute);
        await loadActiveReminders(); // Listeyi yenile
        Alert.alert("Eklendi", `Saat ${hour}:${minute < 10 ? '0'+minute:minute} için hatırlatıcı kuruldu.`);
      } catch (e) {
        Alert.alert("Hata", "Alarm kurulamadı");
      }
    }
  };

  // Alarm Silme
  const deleteReminder = async (id: string) => {
    await Notifications.cancelScheduledNotificationAsync(id);
    await loadActiveReminders();
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* 1. İlaç Bilgi Kartı */}
        <Card style={styles.card}>
          <Card.Title title={item.medicine.name} subtitle={`Barkod: ${item.medicine.barcode}`} />
          <Card.Content>
            <View style={styles.row}>
                <Text style={styles.label}>Fiyat:</Text>
                <Text style={styles.value}>{item.medicine.price ? `${item.medicine.price} ₺` : 'Bilgi Yok'}</Text>
            </View>
            <Divider style={{marginVertical: 5}} />
            <View>
                <Text style={styles.label}>Kullanım Önerisi:</Text>
                <Text style={styles.infoText}>{item.medicine.usageType || "Kullanım bilgisi girilmemiş."}</Text>
            </View>
            <Divider style={{marginVertical: 5}} />
            <View style={styles.row}>
                <Text style={styles.label}>Stok:</Text>
                <Text style={styles.value}>{item.quantity} Kutu</Text>
            </View>
            <View style={styles.row}>
                <Text style={styles.label}>SKT:</Text>
                <Text style={styles.value}>{item.expirationDate}</Text>
            </View>
          </Card.Content>
        </Card>

        {/* 2. Hatırlatıcılar Listesi */}
        <Text variant="titleMedium" style={styles.sectionTitle}>⏰ Hatırlatıcılar</Text>
        
        {reminders.length === 0 ? (
          <Card style={styles.card}>
            <Card.Content><Text>Henüz hatırlatıcı kurulmamış.</Text></Card.Content>
          </Card>
        ) : (
          reminders.map((notif, index) => {
            const trigger = notif.trigger as any;
            // Saat ve dakikayı düzgün göstermek için
            const hour = trigger.hour < 10 ? `0${trigger.hour}` : trigger.hour;
            const minute = trigger.minute < 10 ? `0${trigger.minute}` : trigger.minute;
            
            return (
              <List.Item
                key={notif.identifier}
                title={`Her gün: ${hour}:${minute}`}
                left={props => <List.Icon {...props} icon="alarm" />}
                right={props => <IconButton {...props} icon="delete" iconColor="red" onPress={() => deleteReminder(notif.identifier)} />}
                style={{ backgroundColor: 'white', marginBottom: 2, borderRadius: 5 }}
              />
            );
          })
        )}
        
        <View style={{height: 100}} /> 
      </ScrollView>

      {/* 3. Ekleme Butonu (FAB) */}
      <FAB
        icon="alarm-plus"
        label="Hatırlatma Ekle"
        style={styles.fab}
        onPress={() => setShowPicker(true)}
      />

      {showPicker && (
        <DateTimePicker
          value={new Date()}
          mode="time"
          is24Hour={true}
          display="default"
          onChange={handleAddReminder}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 10 },
  card: { marginBottom: 15, backgroundColor: 'white' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  label: { fontWeight: 'bold', color: '#555' },
  value: { color: '#000' },
  infoText: { fontStyle: 'italic', color: '#444', marginTop: 2 },
  sectionTitle: { marginLeft: 5, marginBottom: 10, marginTop: 10, color: '#6200ee' },
  fab: { position: 'absolute', margin: 16, right: 0, bottom: 0, backgroundColor: '#6200ee' },
});