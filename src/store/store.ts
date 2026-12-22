import { configureStore } from '@reduxjs/toolkit'
import { prasadamApi } from '../api/prasadamApi'

export function createStore() {
  return configureStore({
    reducer: {
      [prasadamApi.reducerPath]: prasadamApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(prasadamApi.middleware),
  })
}
