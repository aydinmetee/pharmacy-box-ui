import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

import { ScannerScreen } from './src/screens/ScannerScreen';
import { InventoryScreen } from './src/screens/InventoryScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext'; // Context'i import ettik

const Tab = createBottomTabNavigator();

// Ana uygulama (Tablar) ayrı bir bileşen olsun
const AppTabs = () => {
  const { logout } = useAuth(); // Çıkış yap butonu için

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerRight: () => (
            <Ionicons 
                name="log-out-outline" 
                size={24} 
                color="red" 
                style={{ marginRight: 15 }} 
                onPress={logout} // Çıkış yap
            />
        ),
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'Tara') iconName = focused ? 'scan-circle' : 'scan-outline';
          else if (route.name === 'Dolabım') iconName = focused ? 'medkit' : 'medkit-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200ee',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Tara" component={ScannerScreen} options={{ title: 'Barkod Tara' }} />
      <Tab.Screen name="Dolabım" component={InventoryScreen} options={{ title: 'İlaç Envanterim' }} />
    </Tab.Navigator>
  );
};

// Navigasyon Yöneticisi (Auth durumuna göre karar veren)
const Navigation = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? <AppTabs /> : <LoginScreen />}
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <PaperProvider>
        <Navigation />
      </PaperProvider>
    </AuthProvider>
  );
}