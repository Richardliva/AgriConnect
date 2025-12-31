// Quick test of Redux store structure
const mockState = {
  user: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null,
    phoneNumber: null,
    location: null,
    farmSize: null,
  },
  crops: {
    crops: [],
    selectedCrop: null,
    loading: false,
    error: null,
    filters: {
      category: null,
      minPrice: null,
      maxPrice: null,
      location: null,
    },
  },
  mpesa: {
    transactions: [],
    balance: 0,
    loading: false,
    error: null,
    stkPushStatus: null,
    lipaNaMpesaStatus: null,
    paymentUrl: null,
    mpesaNumber: null,
  },
};

console.log('Mock state structure:');
console.log('- crops.crops:', mockState.crops.crops);
console.log('- crops.crops.length:', mockState.crops.crops.length);
console.log('- mpesa.balance:', mockState.mpesa.balance);

// This should work without error
const cropsLength = mockState.crops.crops?.length || 0;
console.log('Safe crops length:', cropsLength);
