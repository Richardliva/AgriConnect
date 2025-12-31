import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalValue: 0,
};

const cropSlice = createSlice({
  name: 'crops',
  initialState,
  reducers: {
    addCrop: (state, action) => {
      const newCrop = {
        ...action.payload,
        id: Date.now().toString(),
        dateAdded: new Date().toISOString(),
        status: 'active',
      };
      state.items.push(newCrop);
      state.totalValue += newCrop.quantity * newCrop.price;
    },
    updateCrop: (state, action) => {
      const index = state.items.findIndex(crop => crop.id === action.payload.id);
      if (index !== -1) {
        const oldValue = state.items[index].quantity * state.items[index].price;
        const newValue = action.payload.quantity * action.payload.price;
        state.totalValue += (newValue - oldValue);
        state.items[index] = { ...state.items[index], ...action.payload };
      }
    },
    deleteCrop: (state, action) => {
      const index = state.items.findIndex(crop => crop.id === action.payload);
      if (index !== -1) {
        state.totalValue -= state.items[index].quantity * state.items[index].price;
        state.items.splice(index, 1);
      }
    },
  },
});

export const { addCrop, updateCrop, deleteCrop } = cropSlice.actions;
export default cropSlice.reducer;
