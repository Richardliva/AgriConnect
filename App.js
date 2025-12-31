import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { store } from './src/redux/store';

// Import Navigation and Screens
import MainTabNavigator from './src/navigation/MainTabNavigator';
import WeatherDetailScreen from './src/modules/farmer/screens/WeatherDetailScreen';
import MarketplaceScreen from './src/modules/farmer/screens/MarketplaceScreen';
import ExpertsScreen from './src/modules/farmer/screens/ExpertsScreen';
import CropDoctorScreen from './src/modules/farmer/screens/CropDoctorScreen';
import ProfileScreen from './src/modules/farmer/screens/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabNavigator} />
          <Stack.Screen 
            name="WeatherDetail" 
            component={WeatherDetailScreen}
            options={{ 
              headerShown: true,
              title: 'Weather Forecast',
              headerStyle: {
                backgroundColor: '#2E7D32',
              },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen 
            name="Marketplace" 
            component={MarketplaceScreen}
            options={{ 
              headerShown: true,
              title: 'Marketplace',
              headerStyle: {
                backgroundColor: '#2E7D32',
              },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen 
            name="Experts" 
            component={ExpertsScreen}
            options={{ 
              headerShown: true,
              title: 'Agricultural Experts',
              headerStyle: {
                backgroundColor: '#2E7D32',
              },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen 
            name="CropDoctor" 
            component={CropDoctorScreen}
            options={{ 
              headerShown: true,
              title: 'Crop Doctor AI',
              headerStyle: {
                backgroundColor: '#2E7D32',
              },
              headerTintColor: '#fff',
            }}
          />
          <Stack.Screen 
            name="Profile" 
            component={ProfileScreen}
            options={{ 
              headerShown: true,
              title: 'My Profile',
              headerStyle: {
                backgroundColor: '#2E7D32',
              },
              headerTintColor: '#fff',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}
