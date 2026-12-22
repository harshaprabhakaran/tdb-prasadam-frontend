import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'
import * as mockApi from './mockApi'
import type { Counter, CreateOrderRequest, Item, Order, OrdersQuery, OrdersResult, Temple } from './types'

type ApiError = { message: string }

async function toResult<T>(call: Promise<T>): Promise<{ data: T } | { error: ApiError }> {
  try {
    return { data: await call }
  } catch (error) {
    return { error: { message: error instanceof Error ? error.message : 'Something went wrong.' } }
  }
}

export const prasadamApi = createApi({
  reducerPath: 'prasadamApi',
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Orders'],
  endpoints: (builder) => ({
    getTemples: builder.query<Temple[], undefined>({
      queryFn: () => toResult(mockApi.getTemples()),
    }),
    getItems: builder.query<Item[], string>({
      queryFn: (templeId) => toResult(mockApi.getItems(templeId)),
    }),
    getCounters: builder.query<Counter[], string>({
      queryFn: (templeId) => toResult(mockApi.getCounters(templeId)),
    }),
    createOrder: builder.mutation<Order, CreateOrderRequest>({
      queryFn: (request) => toResult(mockApi.createOrder(request)),
      invalidatesTags: (order) => (order ? ['Orders'] : []),
    }),
    getOrders: builder.query<OrdersResult, OrdersQuery>({
      queryFn: (query) => toResult(mockApi.getOrders(query)),
      providesTags: ['Orders'],
    }),
    cancelOrder: builder.mutation<Order, string>({
      queryFn: (orderId) => toResult(mockApi.cancelOrder(orderId)),
      invalidatesTags: (order) => (order ? ['Orders'] : []),
    }),
  }),
})

export const {
  useGetTemplesQuery,
  useGetItemsQuery,
  useGetCountersQuery,
  useCreateOrderMutation,
  useGetOrdersQuery,
  useCancelOrderMutation,
} = prasadamApi

export function usePlaceOrder() {
  const [placeOrder, { isLoading, error }] = useCreateOrderMutation({ fixedCacheKey: 'place-order' })
  return { placeOrder, isPlacing: isLoading, error }
}
