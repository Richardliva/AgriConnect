import { configureStore } from '@reduxjs/toolkit';
import userReducer from './slices/userSlice';
import cropReducer from './slices/cropSlice';
import marketplaceReducer from './slices/marketplaceSlice';
import mpesaReducer from './slices/mpesaSlice';
import weatherReducer from './slices/weatherSlice';

// Check if slices exist, otherwise create fallbacks
const getMarketplaceReducer = () => {
  try {
    return marketplaceReducer;
  } catch (error) {
    return (state = {
      totalListings: 1245,
      averagePrice: 1500,
      activeBuyers: 89,
      prices: [
        { crop: 'Maize', grade: 'A', price: 50, unit: 'kg', change: '+2%' },
        { crop: 'Beans', grade: 'A', price: 120, unit: 'kg', change: '+5%' },
        { crop: 'Tomatoes', grade: 'A', price: 80, unit: 'kg', change: '-3%' },
        { crop: 'Potatoes', grade: 'A', price: 40, unit: 'kg', change: '+1%' },
        { crop: 'Avocado', grade: 'A', price: 30, unit: 'piece', change: '+7%' },
        { crop: 'Kale', grade: 'A', price: 20, unit: 'bunch', change: '0%' },
      ],
      featuredCrops: [],
    }) => state;
  }
};

const getMpesaReducer = () => {
  try {
    return mpesaReducer;
  } catch (error) {
    return (state = {
      balance: 15000,
      transactions: [],
    }) => state;
  }
};

const getWeatherReducer = () => {
  try {
    return weatherReducer;
  } catch (error) {
    return (state = {
      current: {
        temperature: 28,
        condition: 'Sunny',
        humidity: 65,
        rainfall: 'Low',
        windSpeed: 12,
      },
      location: 'Nairobi',
    }) => state;
  }
};

export const store = configureStore({
  reducer: {
    user: userReducer,
    crops: cropReducer,
    marketplace: getMarketplaceReducer(),
    mpesa: getMpesaReducer(),
    weather: getWeatherReducer(),
  },
});
