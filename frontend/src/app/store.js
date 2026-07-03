import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/authSlice.js';
import { projectsApi } from '../features/projectsApi.js';
import { tasksApi } from '../features/tasksApi.js';
import { notificationsApi } from '../features/notificationsApi.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [projectsApi.reducerPath]: projectsApi.reducer,
    [tasksApi.reducerPath]: tasksApi.reducer,
    [notificationsApi.reducerPath]: notificationsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      projectsApi.middleware,
      tasksApi.middleware,
      notificationsApi.middleware
    ),
});
