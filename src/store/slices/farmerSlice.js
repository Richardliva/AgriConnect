import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  crops: [],
  earnings: 0,
  activeListings: 0,
  rating: 4.8,
  loading: false,
  error: null,
};

const farmerSlice = createSlice({
  name: 'farmer',
  initialState,
  reducers: {
    addCrop: (state, action) => {
      state.crops.push(action.payload);
      state.activeListings += 1;
    },
    removeCrop: (state, action) => {
      state.crops = state.crops.filter(crop => crop.id !== action.payload);
      state.activeListings -= 1;
    },
    updateCrop: (state, action) => {
      const index = state.crops.findIndex(crop => crop.id === action.payload.id);
      if (index !== -1) {
        state.crops[index] = action.payload;
      }
    },
    setEarnings: (state, action) => {
      state.earnings = action.payload;
    },
    setRating: (state, action) => {
      state.rating = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { 
  addCrop, 
  removeCrop, 
  updateCrop, 
  setEarnings, 
  setRating, 
  setLoading, 
  setError 
} = farmerSlice.actions;
export default farmerSlice.reducer;
