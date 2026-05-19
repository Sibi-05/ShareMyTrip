import { createSlice }
from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true,
  },

  reducers: {
    setCredentials: (
      state,
      action
    ) => {
      state.user =
        action.payload.user;

      state.token =
        action.payload.token;

      state.isAuthenticated = true;

      state.loading = false;
    },

    logout: (state) => {
      state.user = null;

      state.token = null;

      state.isAuthenticated = false;

      state.loading = false;
    },

    finishLoading: (state) => {
      state.loading = false;
    },
  },
});

export const {
  setCredentials,
  logout,
  finishLoading,
} = authSlice.actions;

export default authSlice.reducer;