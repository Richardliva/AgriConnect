import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  phoneNumber: null,
  location: null,
  farmSize: null,
  firstName: 'Farmer',
  county: 'Nairobi', // Default county
  profile: {
    name: '',
    email: '',
    phone: '',
    location: '',
    farmSize: '',
    crops: [],
  },
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      if (action.payload.firstName) {
        state.firstName = action.payload.firstName;
      }
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      if (action.payload.firstName) {
        state.firstName = action.payload.firstName;
      }
      if (action.payload.county) {
        state.county = action.payload.county;
      }
    },
    updateProfile: (state, action) => {
      state.profile = { ...state.profile, ...action.payload };
    },
    setToken: (state, action) => {
      state.token = action.payload;
    },
    setPhoneNumber: (state, action) => {
      state.phoneNumber = action.payload;
    },
    setLocation: (state, action) => {
      state.location = action.payload;
    },
    setCounty: (state, action) => {
      state.county = action.payload;
    },
    setFarmSize: (state, action) => {
      state.farmSize = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.phoneNumber = null;
      state.location = null;
      state.farmSize = null;
    },
  },
});

export const {
  setUser,
  updateUser,
  updateProfile,
  setToken,
  setPhoneNumber,
  setLocation,
  setCounty,
  setFarmSize,
  setLoading,
  setError,
  logout,
} = userSlice.actions;

export default userSlice.reducer;
