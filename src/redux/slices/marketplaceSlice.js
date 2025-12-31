import { createSlice } from '@reduxjs/toolkit';

const initialState = {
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
};

const marketplaceSlice = createSlice({
  name: 'marketplace',
  initialState,
  reducers: {
    addListing: (state, action) => {
      state.totalListings += 1;
    },
    updateMarketPrices: (state, action) => {
      state.prices = action.payload;
    },
    setActiveBuyers: (state, action) => {
      state.activeBuyers = action.payload;
    },
  },
});

export const { addListing, updateMarketPrices, setActiveBuyers } = marketplaceSlice.actions;
export default marketplaceSlice.reducer;
