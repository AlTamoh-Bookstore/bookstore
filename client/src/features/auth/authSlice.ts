import { createSlice } from '@reduxjs/toolkit';
import { setAccessToken } from '@/lib/axiosClient';
import type { AuthUser } from './types';
import { authApi } from './authApi';

interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'authenticating' | 'authenticated' | 'unauthenticated';
}

const initialState: AuthState = {
  user: null,
  status: 'idle',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut(state) {
      state.user = null;
      state.status = 'unauthenticated';
      setAccessToken(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.me.matchFulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
      })
      .addMatcher(authApi.endpoints.me.matchRejected, (state) => {
        if (!state.user) state.status = 'unauthenticated';
      })
      .addMatcher(authApi.endpoints.register.matchFulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        setAccessToken(action.payload.accessToken);
      })
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        setAccessToken(action.payload.accessToken);
      })
      .addMatcher(authApi.endpoints.socialGoogle.matchFulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        setAccessToken(action.payload.accessToken);
      })
      .addMatcher(authApi.endpoints.socialFacebook.matchFulfilled, (state, action) => {
        state.user = action.payload.user;
        state.status = 'authenticated';
        setAccessToken(action.payload.accessToken);
      })
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
        setAccessToken(null);
      });
  },
});

export const { loggedOut } = authSlice.actions;
export default authSlice.reducer;
