export type Temple = {
  id: string
  name: string
}

export type Item = {
  id: string
  templeId: string
  name: string
  price: number
  isActive: boolean
}

export type Counter = {
  id: string
  templeId: string
  name: string
}

export const orderStatuses = ['Placed', 'Collected', 'Cancelled'] as const

export type OrderStatus = (typeof orderStatuses)[number]

export type OrderLine = {
  itemId: string
  name: string
  price: number
  quantity: number
}

export type Order = {
  id: string
  templeId: string
  templeName: string
  counterId: string
  counterName: string
  collectionDate: string
  devoteeName: string
  phone: string
  lines: OrderLine[]
  total: number
  status: OrderStatus
}

export type CreateOrderRequest = {
  requestId: string
  templeId: string
  counterId: string
  collectionDate: string
  devoteeName: string
  phone: string
  lines: { itemId: string; quantity: number }[]
}

export type OrdersQuery = {
  date?: string
  status?: OrderStatus
  phone?: string
  page: number
  pageSize: number
}

export type OrdersResult = {
  orders: Order[]
  total: number
}
