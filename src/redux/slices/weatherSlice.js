import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  current: {
    temperature: 28,
    condition: 'Sunny',
    humidity: 65,
    rainfall: 'Low',
    windSpeed: 12,
    windDirection: 'NE',
    uvIndex: 8,
    feelsLike: 30,
  },
  forecast: [
    { day: 'Today', date: '15/12/2024', high: 28, low: 18, condition: 'Sunny', icon: 'weather-sunny', rainChance: 10 },
    { day: 'Mon', date: '16/12/2024', high: 27, low: 17, condition: 'Partly Cloudy', icon: 'weather-partly-cloudy', rainChance: 20 },
    { day: 'Tue', date: '17/12/2024', high: 26, low: 17, condition: 'Light Rain', icon: 'weather-rainy', rainChance: 60 },
    { day: 'Wed', date: '18/12/2024', high: 25, low: 16, condition: 'Rain', icon: 'weather-pouring', rainChance: 80 },
    { day: 'Thu', date: '19/12/2024', high: 27, low: 17, condition: 'Cloudy', icon: 'weather-cloudy', rainChance: 30 },
  ],
  location: 'Nairobi',
  lastUpdated: new Date().toISOString(),
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    updateWeather: (state, action) => {
      state.current = { ...state.current, ...action.payload.current };
      state.lastUpdated = new Date().toISOString();
    },
    setLocation: (state, action) => {
      state.location = action.payload;
    },
    updateForecast: (state, action) => {
      state.forecast = action.payload;
    },
  },
});

export const { updateWeather, setLocation, updateForecast } = weatherSlice.actions;
export default weatherSlice.reducer;
