import { faker } from '@faker-js/faker/locale/en_IN'
import { addDays, format, startOfToday } from 'date-fns'
import type { Counter, Item, Order, OrderStatus, Temple } from './types'

export const temples: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharma Sastha Temple' },
  { id: 'ettumanoor', name: 'Ettumanoor Mahadeva Temple' },
]

export const items: Item[] = [
  { id: 'sab-aravana', templeId: 'sabarimala', name: 'Aravana', price: 100, isActive: true },
  { id: 'sab-appam', templeId: 'sabarimala', name: 'Appam', price: 50, isActive: true },
  { id: 'sab-unniyappam', templeId: 'sabarimala', name: 'Unniyappam', price: 40, isActive: true },
  { id: 'sab-palpayasam', templeId: 'sabarimala', name: 'Palpayasam', price: 80, isActive: true },
  { id: 'sab-ghee', templeId: 'sabarimala', name: 'Sacred Ghee', price: 120, isActive: true },
  { id: 'sab-panchamritam', templeId: 'sabarimala', name: 'Panchamritam', price: 75, isActive: true },
  { id: 'sab-aval', templeId: 'sabarimala', name: 'Aval Nivedyam', price: 30, isActive: false },
  { id: 'sab-vella', templeId: 'sabarimala', name: 'Vella Nivedyam', price: 35, isActive: false },
  { id: 'ett-palpayasam', templeId: 'ettumanoor', name: 'Palpayasam', price: 90, isActive: true },
  { id: 'ett-neypayasam', templeId: 'ettumanoor', name: 'Ney Payasam', price: 110, isActive: true },
  { id: 'ett-unniyappam', templeId: 'ettumanoor', name: 'Unniyappam', price: 35, isActive: true },
  { id: 'ett-ada', templeId: 'ettumanoor', name: 'Ada', price: 45, isActive: true },
  { id: 'ett-thrimadhuram', templeId: 'ettumanoor', name: 'Thrimadhuram', price: 30, isActive: true },
  { id: 'ett-aval', templeId: 'ettumanoor', name: 'Aval Nivedyam', price: 50, isActive: true },
  { id: 'ett-pazham', templeId: 'ettumanoor', name: 'Pazham Nivedyam', price: 20, isActive: false },
  { id: 'ett-modakam', templeId: 'ettumanoor', name: 'Modakam', price: 60, isActive: false },
]

export const counters: Counter[] = [
  { id: 'sab-sannidhanam', templeId: 'sabarimala', name: 'Sannidhanam Counter' },
  { id: 'sab-pampa', templeId: 'sabarimala', name: 'Pampa Counter' },
  { id: 'sab-nilakkal', templeId: 'sabarimala', name: 'Nilakkal Counter' },
  { id: 'ett-east', templeId: 'ettumanoor', name: 'East Gate Counter' },
  { id: 'ett-west', templeId: 'ettumanoor', name: 'West Gate Counter' },
]

function pickStatus(dayOffset: number): OrderStatus {
  if (dayOffset < 0) return faker.helpers.arrayElement(['Collected', 'Collected', 'Cancelled'])
  if (dayOffset > 0) return faker.helpers.arrayElement(['Placed', 'Placed', 'Cancelled'])
  return faker.helpers.arrayElement(['Placed', 'Collected'])
}

function createSeedOrder(orderNumber: number): Order {
  const temple = faker.helpers.arrayElement(temples)
  const counter = faker.helpers.arrayElement(counters.filter(({ templeId }) => templeId === temple.id))
  const activeItems = items.filter((item) => item.templeId === temple.id && item.isActive)
  const lines = faker.helpers.arrayElements(activeItems, { min: 1, max: 3 }).map((item) => ({
    itemId: item.id,
    name: item.name,
    price: item.price,
    quantity: faker.number.int({ min: 1, max: 5 }),
  }))
  const dayOffset = faker.number.int({ min: -7, max: 7 })

  return {
    id: `PRD-${orderNumber}`,
    templeId: temple.id,
    templeName: temple.name,
    counterId: counter.id,
    counterName: counter.name,
    collectionDate: format(addDays(startOfToday(), dayOffset), 'yyyy-MM-dd'),
    devoteeName: faker.person.fullName(),
    phone: `90000${faker.string.numeric(5)}`,
    lines,
    total: lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
    status: pickStatus(dayOffset),
  }
}

export function createSeedOrders(count: number): Order[] {
  faker.seed(2026)
  return Array.from({ length: count }, (_, index) => createSeedOrder(1000 + count - index))
}
