import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Alert, Switch } from 'react-native';
import { Text, Button, TextInput, Modal, Portal, Card, Provider as PaperProvider } from 'react-native-paper';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';

import { fetchMedicineByBarcode, addInventoryItem, requestNewMedicine } from '../services/api';
import { AddInventoryForm } from '../components/AddInventoryForm';
import { Medicine, InventoryRequest } from '../types';

export const ScannerScreen = () => {
  const navigation = useNavigation<any>();
  const [permission, requestPermission] = useCameraPermissions();
  
  const [scanning, setScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [currentMedicine, setCurrentMedicine] = useState<Medicine | null>(null);

  // SERİ OKUTMA MODU
  const [isSerialMode, setIsSerialMode] = useState(false);

  // YENİ İLAÇ TANIMLAMA MODALI
  const [showNewMedModal, setShowNewMedModal] = useState(false);
  const [unknownBarcode, setUnknownBarcode] = useState('');
  const [newMedName, setNewMedName] = useState('');

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, [permission]);

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (!scanning) return;
    setScanning(false);
    setLoading(true);

    try {
      const medicine = await fetchMedicineByBarcode(data);
      setCurrentMedicine(medicine);
    } catch (error: any) {
      if (error.response?.status === 404) {
        // İlaç bulunamadı -> Yeni tanımlama sor
        setUnknownBarcode(data);
        Alert.alert(
          "Bulunamadı",
          "Bu barkod sistemde kayıtlı değil. Yeni tanımlamak ister misiniz?",
          [
            { text: "Hayır", onPress: () => setScanning(true) },
            { text: "Evet", onPress: () => setShowNewMedModal(true) }
          ]
        );
      } else {
        Alert.alert("Hata", "Bir sorun oluştu.");
        setScanning(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInventory = async (requestData: InventoryRequest) => {
    setLoading(true);
    try {
      await addInventoryItem(requestData);
      
      // SERİ OKUT MODU KONTROLÜ
      if (isSerialMode) {
        Alert.alert("Kaydedildi ✅", "Sıradaki ürünü okutun...");
        setCurrentMedicine(null);
        setScanning(true);
      } else {
        // Normal Mod: Hatırlatıcı sor
        Alert.alert("Başarılı", "İlaç dolaba eklendi. Hatırlatıcı kurmak ister misiniz?", [
          { 
            text: "Hayır", 
            onPress: () => { 
               setCurrentMedicine(null); 
               setScanning(true); 
            } 
          },
          { 
            text: "Evet, Ayarla", 
            onPress: () => {
               setCurrentMedicine(null);
               setScanning(true);
               navigation.navigate('Dolabım'); // Detaya yönlendir
            } 
          }
        ]);
      }
      
    } catch (error) {
      Alert.alert("Hata", "Kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  const handleNewMedicineRequest = async () => {
    if (!newMedName) {
      Alert.alert("Hata", "Lütfen bir ilaç adı girin.");
      return;
    }
    try {
      await requestNewMedicine(unknownBarcode, newMedName);
      Alert.alert("Teşekkürler", "Talebiniz alındı, onay bekliyor.");
      setShowNewMedModal(false);
      setNewMedName('');
      setScanning(true);
    } catch (e) {
      Alert.alert("Hata", "Talep gönderilemedi.");
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}><Text>Kamera izni verin.</Text><Button onPress={requestPermission}>İzin Ver</Button></View>
    );
  }

  return (
    <View style={styles.container}>
      {scanning && !currentMedicine && (
        <View style={styles.cameraContainer}>
          <CameraView style={StyleSheet.absoluteFillObject} facing="back" onBarcodeScanned={handleBarCodeScanned} />
          
          <View style={styles.topOverlay}>
             <View style={styles.serialSwitch}>
                <Text style={{color: 'white', fontWeight: 'bold', marginRight: 10}}>Seri Okut</Text>
                <Switch value={isSerialMode} onValueChange={setIsSerialMode} trackColor={{false: '#767577', true: '#6200ee'}} thumbColor={'white'} />
             </View>
          </View>

          <View style={styles.overlay}><Text style={styles.overlayText}>İlacı okutun</Text></View>
        </View>
      )}

      {currentMedicine && (
        <AddInventoryForm 
          medicine={currentMedicine} 
          onSave={handleSaveInventory} 
          onCancel={() => { setCurrentMedicine(null); setScanning(true); }} 
          loading={loading} 
        />
      )}

      {/* YENİ İLAÇ TANIMLAMA MODALI */}
      <Portal>
        <Modal visible={showNewMedModal} onDismiss={() => { setShowNewMedModal(false); setScanning(true); }} contentContainerStyle={styles.modal}>
          <Text variant="titleMedium" style={{marginBottom: 10}}>Yeni İlaç Tanımla</Text>
          <Text style={{marginBottom: 10}}>Barkod: {unknownBarcode}</Text>
          <TextInput 
            label="İlaç Adı" 
            value={newMedName} 
            onChangeText={setNewMedName} 
            mode="outlined" 
            style={{marginBottom: 20}}
          />
          <Button mode="contained" onPress={handleNewMedicineRequest}>Gönder</Button>
        </Modal>
      </Portal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cameraContainer: { flex: 1 },
  overlay: { position: 'absolute', bottom: 50, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 8 },
  topOverlay: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  serialSwitch: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20 },
  overlayText: { color: 'white' },
  modal: { backgroundColor: 'white', padding: 20, margin: 20, borderRadius: 10 }
});