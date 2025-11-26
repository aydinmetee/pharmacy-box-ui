import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, Alert, Platform } from 'react-native';
import { Card, Text, Chip, Avatar, IconButton, Searchbar, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';

// Servislerimiz ve Tiplerimiz
import { fetchUserInventory, deleteInventoryItem, decreaseInventoryQuantity } from '../services/api';
import { scheduleMedicineReminder } from '../services/notifications';
import { InventoryItem } from '../types';

export const InventoryScreen = () => {

  const navigation = useNavigation<any>();
  // --- STATE TANIMLAMALARI ---
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Arama ve Filtreleme State'leri
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' veya 'expired'

  // Alarm (Saat Seçici) State'leri
  const [showPicker, setShowPicker] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  // --- VERİ ÇEKME ---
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

  // --- YARDIMCI FONKSİYON: TARİH KONTROLÜ ---
  const isExpired = (dateString: string) => {
    const today = new Date();
    const expDate = new Date(dateString);
    // Tarih bugünden küçükse geçmiş demektir
    return expDate < today;
  };

  // --- FİLTRELEME MANTIĞI ---
  const filteredInventory = inventory.filter(item => {
    // 1. İsim Araması (Küçük harfe çevirip ara)
    const matchesSearch = item.medicine.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Buton Filtresi (Tarihi Geçenler)
    if (filterType === 'expired') {
       return matchesSearch && isExpired(item.expirationDate);
    }
    
    return matchesSearch;
  });

  // --- İŞLEM 1: SİLME ---
  const handleDelete = (id: number, name: string) => {
    Alert.alert(
      "Siliniyor",
      `${name} envanterden silinsin mi?`,
      [
        { text: "İptal", style: "cancel" },
        { 
          text: "Sil", 
          style: "destructive", 
          onPress: async () => {
            try {
              await deleteInventoryItem(id);
              loadData(); // Listeyi güncelle
            } catch (e) {
              Alert.alert("Hata", "Silinemedi");
            }
          }
        }
      ]
    );
  };

  // --- İŞLEM 2: ADET DÜŞÜRME ---
  const handleDecrease = async (id: number) => {
    try {
      await decreaseInventoryQuantity(id);
      loadData(); // Adet düştü mü görmek için yenile
    } catch (e) {
      Alert.alert("Hata", "Güncellenemedi");
    }
  };

  // --- İŞLEM 3: ALARM KURMA ---
  const handleTimeConfirm = async (event: any, date?: Date) => {
    // Android'de iptal edilirse veya seçim biterse 'dismissed' döner
    if (event.type === 'dismissed') {
      setShowPicker(false);
      return;
    }

    if (date && selectedItem) {
      setShowPicker(false);
      const hour = date.getHours();
      const minute = date.getMinutes();

      try {
        await scheduleMedicineReminder(selectedItem.medicine.name, hour, minute);
        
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

  const onReminderPress = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowPicker(true);
  };

  // --- LİSTE ELEMANI GÖRÜNÜMÜ ---
  const renderItem = ({ item }: { item: InventoryItem }) => {
    const expired = isExpired(item.expirationDate);
    // Birim çevirisi
    const unitLabel = item.unitType === 'BOX' ? 'Kutu' : 'Adet';

    return (
      <Card style={[styles.card, expired && styles.expiredCard]} onPress={() => navigation.navigate('MedicineDetail', { item })}>
        <Card.Title
          title={item.medicine.name}
          titleStyle={expired ? { color: 'red' } : {}}
          subtitle={`SKT: ${item.expirationDate} ${expired ? '(TARİHİ GEÇMİŞ!)' : ''}`}
          subtitleStyle={expired ? { color: 'red', fontWeight: 'bold' } : {}}
          left={(props) => (
            <Avatar.Icon 
              {...props} 
              icon={expired ? "alert-circle" : "pill"} 
              style={expired ? {backgroundColor: '#ffebee'} : {}}
              color={expired ? 'red' : 'white'}
            />
          )}
        />
        
        <Card.Actions style={styles.cardActions}>
          {/* BİRİM BİLGİSİ GÜNCELLENDİ */}
          <Chip icon="information" style={{backgroundColor: '#e0e0e0'}}>
             {item.quantity} {unitLabel}
          </Chip>

          <View style={styles.actionButtons}>
            {/* Butonlar aynı (Azalt, Alarm, Sil) */}
            <IconButton icon="minus-circle-outline" iconColor="#6200ee" size={24} onPress={() => handleDecrease(item.id)}/>
            <IconButton icon="bell-ring-outline" iconColor="#6200ee" size={24} onPress={() => onReminderPress(item)} />
            <IconButton icon="trash-can-outline" iconColor="red" size={24} onPress={() => handleDelete(item.id, item.medicine.name)} />
          </View>
        </Card.Actions>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      
      {/* --- ARAMA VE FİLTRE ALANI --- */}
      <View style={styles.filterContainer}>
        <Searchbar
          placeholder="İlaç ara..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={{ minHeight: 0 }} // Android'de input kaymasını önler
        />

        <SegmentedButtons
          value={filterType}
          onValueChange={setFilterType}
          buttons={[
            {
              value: 'all',
              label: 'Tümü',
              icon: 'pill',
            },
            {
              value: 'expired',
              label: 'Tarihi Geçenler',
              icon: 'alert-circle-outline',
              checkedColor: 'red',
              style: { backgroundColor: filterType === 'expired' ? '#ffebee' : undefined }
            },
          ]}
        />
      </View>

      {/* --- LİSTE --- */}
      <FlatList
        data={filteredInventory}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadData} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
               <IconButton icon="magnify-remove-outline" size={50} iconColor="#ccc" />
               <Text style={{color:'#888'}}>Sonuç bulunamadı.</Text>
            </View>
          ) : null
        }
      />

      {/* --- SAAT SEÇİCİ --- */}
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
  filterContainer: { padding: 10, backgroundColor: 'white', elevation: 2, marginBottom: 5 },
  searchBar: { marginBottom: 10, backgroundColor: '#f0f0f0', height: 45 },
  listContent: { padding: 10, paddingBottom: 80 },
  card: { marginBottom: 12, backgroundColor: 'white', elevation: 2 },
  expiredCard: { borderColor: 'red', borderWidth: 1.5 },
  cardActions: { justifyContent: 'space-between', paddingTop: 0, paddingBottom: 10 },
  actionButtons: { flexDirection: 'row' },
  emptyContainer: { padding: 40, alignItems: 'center', justifyContent: 'center' }
});