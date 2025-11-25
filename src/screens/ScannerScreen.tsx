import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { fetchMedicineByBarcode, addInventoryItem } from '../services/api';
import { AddInventoryForm } from '../components/AddInventoryForm';
import { Medicine, InventoryRequest } from '../types';

export const ScannerScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [currentMedicine, setCurrentMedicine] = useState<Medicine | null>(null);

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
    } catch (error) {
      Alert.alert("Bulunamadı", "Sistemde yok.", [{ text: "Tamam", onPress: () => setScanning(true) }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveInventory = async (requestData: InventoryRequest) => {
    setLoading(true);
    try {
      await addInventoryItem(requestData);
      Alert.alert("Başarılı", "Eklendi!", [
        { text: "Tamam", onPress: () => { setCurrentMedicine(null); setScanning(true); } }
      ]);
    } catch (error) {
      Alert.alert("Hata", "Kaydedilemedi.");
    } finally {
      setLoading(false);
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
          <View style={styles.overlay}><Text style={styles.overlayText}>İlacı okutun</Text></View>
        </View>
      )}
      {currentMedicine && (
        <AddInventoryForm medicine={currentMedicine} onSave={handleSaveInventory} onCancel={() => { setCurrentMedicine(null); setScanning(true); }} loading={loading} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' }, // Kamera için siyah zemin
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cameraContainer: { flex: 1 },
  overlay: { position: 'absolute', bottom: 50, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 8 },
  overlayText: { color: 'white' }
});