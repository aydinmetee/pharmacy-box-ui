import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform, Alert } from 'react-native';

// DÜZELTME 1: Deprecated uyarısını gideren yeni ayarlar
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, // Geri uyumluluk için kalsın
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true, // YENİ: Üstten bildirim inmesi için
    shouldShowList: true,   // YENİ: Bildirim merkezinde görünmesi için
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    // Android için kanal ayarı çok önemlidir
    await Notifications.setNotificationChannelAsync('default', {
      name: 'İlaç Hatırlatıcı',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: true,
    });
  }

  if (!Device.isDevice) {
    Alert.alert('Hata', 'Emülatörde bildirimler çalışmayabilir.');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('İzin Yok', 'Bildirim izni vermelisiniz!');
    return false;
  }

  return true;
}

export async function scheduleMedicineReminder(medicineName: string, hour: number, minute: number) {
  const hasPermission = await registerForPushNotificationsAsync();
  if (!hasPermission) return;

  // Hata ayıklama için konsola yazdıralım
  console.log(`Alarm kuruluyor: ${medicineName} için Saat: ${hour}:${minute}`);

  try {
    // DÜZELTME 2: Trigger yapısını daha açık hale getirdik
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "💊 İlaç Vakti!",
        body: `${medicineName} ilacını alma zamanı geldi.`,
        sound: true,
        // Android için kanal ID'sini açıkça belirtelim
        color: '#6200ee', 
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY, // Günlük tekrar
        hour: hour,
        minute: minute,
        channelId: 'default', // Android kanalıyla eşleşmeli
      },
    });

    console.log("Bildirim ID:", id);
    return id;

  } catch (e) {
    console.error("Bildirim hatası:", e);
    throw e;
  }
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}