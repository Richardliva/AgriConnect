import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../modules/farmer/screens/HomeScreen';
import MyCropsScreen from '../modules/farmer/screens/MyCropsScreen';
import EditCropScreen from '../modules/farmer/screens/EditCropScreen';
import AddCropScreen from '../modules/farmer/screens/AddCropScreen';

const Stack = createStackNavigator();

const FarmerStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen 
        name="MyCrops" 
        component={MyCropsScreen}
        options={{
          headerShown: true,
          title: 'My Crops',
          headerStyle: {
            backgroundColor: '#2E7D32',
          },
          headerTintColor: '#fff',
        }}
      />
      <Stack.Screen 
        name="EditCrop" 
        component={EditCropScreen}
        options={{
          headerShown: true,
          title: 'Edit Crop',
          headerStyle: {
            backgroundColor: '#2E7D32',
          },
          headerTintColor: '#fff',
        }}
      />
      <Stack.Screen 
        name="AddCrop" 
        component={AddCropScreen}
        options={{
          headerShown: true,
          title: 'Add New Crop',
          headerStyle: {
            backgroundColor: '#2E7D32',
          },
          headerTintColor: '#fff',
        }}
      />
    </Stack.Navigator>
  );
};

export default FarmerStackNavigator;
