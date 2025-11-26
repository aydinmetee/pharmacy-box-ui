import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { InventoryScreen } from '../screens/InventoryScreen';
import { MedicineDetailScreen } from '../screens/MedicineDetailScreen';

const Stack = createStackNavigator();

export const InventoryStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="InventoryList" 
        component={InventoryScreen} 
        options={{ title: 'İlaç Envanterim', headerShown: false }} // Header'ı Tab yönetiyor
      />
      <Stack.Screen 
        name="MedicineDetail" 
        component={MedicineDetailScreen} 
        options={{ title: 'İlaç Detayları', headerBackTitle: 'Geri' }} 
      />
    </Stack.Navigator>
  );
};