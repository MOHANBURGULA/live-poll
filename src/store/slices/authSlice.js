import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  role: null,
  isAuthenticated: false,
  isKicked: false, // Add isKicked state
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload.name;
      state.role = action.payload.role;
      state.isAuthenticated = true;
      state.isKicked = false; // Reset on new user set
    },
    logout: (state) => {
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;
      state.isKicked = false;
    },
    setKicked: (state, action) => {
      state.isKicked = action.payload;
      if (action.payload) {
        state.isAuthenticated = false; // Log out the user logically
      }
    },
  },
});

export const { setUser, logout, setKicked } = authSlice.actions;
export default authSlice.reducer;
