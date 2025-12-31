import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  balance: 15000,
  transactions: [
    { id: '1', type: 'sent', amount: 5000, to: 'John Doe', date: '2024-01-15', time: '10:30 AM' },
    { id: '2', type: 'received', amount: 12000, from: 'Jane Smith', date: '2024-01-14', time: '2:15 PM' },
    { id: '3', type: 'sent', amount: 3000, to: 'Groceries Store', date: '2024-01-13', time: '9:45 AM' },
  ],
};

const mpesaSlice = createSlice({
  name: 'mpesa',
  initialState,
  reducers: {
    addTransaction: (state, action) => {
      state.transactions.unshift(action.payload);
      if (action.payload.type === 'sent') {
        state.balance -= action.payload.amount;
      } else {
        state.balance += action.payload.amount;
      }
    },
    updateBalance: (state, action) => {
      state.balance = action.payload;
    },
  },
});

export const { addTransaction, updateBalance } = mpesaSlice.actions;
export default mpesaSlice.reducer;
