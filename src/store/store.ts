import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist'
import storage from 'redux-persist/es/storage'
import { prasadamApi } from '../api/prasadamApi'
import cartReducer, { cartSchema } from './cartSlice'

const persistedCartReducer = persistReducer(
  {
    key: 'prasadam-cart',
    storage,
    migrate: (saved) => Promise.resolve(cartSchema.safeParse(saved).success ? saved : undefined),
  },
  cartReducer,
)

export function createStore() {
  const store = configureStore({
    reducer: {
      cart: persistedCartReducer,
      [prasadamApi.reducerPath]: prasadamApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE],
        },
      }).concat(prasadamApi.middleware),
  })
  return { store, persistor: persistStore(store) }
}

type AppStore = ReturnType<typeof createStore>['store']

export const useAppSelector = useSelector.withTypes<ReturnType<AppStore['getState']>>()
export const useAppDispatch = useDispatch.withTypes<AppStore['dispatch']>()
