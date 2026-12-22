import { isBefore, isValid, parseISO, startOfToday } from 'date-fns'
import { counters, createSeedOrders, items, temples } from './seed'
import type {
  Counter,
  CreateOrderRequest,
  Item,
  Order,
  OrderLine,
  OrdersQuery,
  OrdersResult,
  Temple,
} from './types'

let network = {
  failureRate: Number(import.meta.env.VITE_API_FAILURE_RATE ?? 0.1),
  minDelay: 200,
  maxDelay: 1000,
}

let orders = createSeedOrders(50)

const orderIdsByRequest = new Map<string, string>()

export function setMockNetwork(changes: Partial<typeof network>) {
  network = { ...network, ...changes }
}

async function simulateNetwork() {
  const { failureRate, minDelay, maxDelay } = network
  const delay = minDelay + Math.random() * (maxDelay - minDelay)
  await new Promise((resolve) => setTimeout(resolve, delay))
  if (Math.random() < failureRate) {
    throw new Error('The temple server did not respond.')
  }
}

export async function getTemples(): Promise<Temple[]> {
  await simulateNetwork()
  return temples
}

export async function getItems(templeId: string): Promise<Item[]> {
  await simulateNetwork()
  return items.filter((item) => item.templeId === templeId)
}

export async function getCounters(templeId: string): Promise<Counter[]> {
  await simulateNetwork()
  return counters.filter((counter) => counter.templeId === templeId)
}

function toOrderLine(templeId: string, { itemId, quantity }: CreateOrderRequest['lines'][number]): OrderLine {
  const item = items.find(({ id }) => id === itemId)
  if (!item || item.templeId !== templeId || !item.isActive) {
    throw new Error('An item in this order is not available.')
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Each item needs a quantity of at least 1.')
  }
  return { itemId, name: item.name, price: item.price, quantity }
}

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  await simulateNetwork()

  const existingId = orderIdsByRequest.get(request.requestId)
  const existingOrder = orders.find((order) => order.id === existingId)
  if (existingOrder) return existingOrder

  const temple = temples.find(({ id }) => id === request.templeId)
  if (!temple) throw new Error('This temple was not found.')

  const counter = counters.find(({ id }) => id === request.counterId)
  if (!counter || counter.templeId !== temple.id) {
    throw new Error('This counter does not belong to the temple.')
  }

  const collectionDate = parseISO(request.collectionDate)
  if (!isValid(collectionDate) || isBefore(collectionDate, startOfToday())) {
    throw new Error('The collection date must be today or later.')
  }

  if (request.lines.length === 0) throw new Error('The order has no items.')
  const lines = request.lines.map((line) => toOrderLine(temple.id, line))

  const order: Order = {
    id: `PRD-${1001 + orders.length}`,
    templeId: temple.id,
    templeName: temple.name,
    counterId: counter.id,
    counterName: counter.name,
    collectionDate: request.collectionDate,
    devoteeName: request.devoteeName,
    phone: request.phone,
    lines,
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    status: 'Placed',
  }
  orders = [order, ...orders]
  orderIdsByRequest.set(request.requestId, order.id)
  return order
}

export async function getOrders({ date, status, phone, page, pageSize }: OrdersQuery): Promise<OrdersResult> {
  await simulateNetwork()
  const matches = orders.filter(
    (order) =>
      (!date || order.collectionDate === date) &&
      (!status || order.status === status) &&
      (!phone || order.phone.includes(phone)),
  )
  const start = (page - 1) * pageSize
  return { orders: matches.slice(start, start + pageSize), total: matches.length }
}

export async function cancelOrder(orderId: string): Promise<Order> {
  await simulateNetwork()
  const order = orders.find(({ id }) => id === orderId)
  if (!order) throw new Error('This order was not found.')
  if (order.status !== 'Placed') throw new Error('Only placed orders can be cancelled.')

  const cancelledOrder: Order = { ...order, status: 'Cancelled' }
  orders = orders.map((current) => (current.id === orderId ? cancelledOrder : current))
  return cancelledOrder
}
