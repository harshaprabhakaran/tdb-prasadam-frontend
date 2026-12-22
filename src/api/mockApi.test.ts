import { addDays, format, subDays } from 'date-fns'
import {
  cancelOrder,
  createOrder,
  getCounters,
  getItems,
  getOrders,
  getTemples,
  setMockNetwork,
} from './mockApi'
import type { CreateOrderRequest } from './types'

const today = format(new Date(), 'yyyy-MM-dd')
const everyOrder = { page: 1, pageSize: 1000 }

function buildRequest(changes: Partial<CreateOrderRequest> = {}): CreateOrderRequest {
  return {
    requestId: crypto.randomUUID(),
    templeId: 'sabarimala',
    counterId: 'sab-pampa',
    collectionDate: today,
    devoteeName: 'Test Devotee',
    phone: '9000012345',
    lines: [
      { itemId: 'sab-aravana', quantity: 2 },
      { itemId: 'sab-appam', quantity: 1 },
    ],
    ...changes,
  }
}

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('network behaviour', () => {
  test.each([
    { random: 0, delay: 200 },
    { random: 1, delay: 1000 },
  ])('waits $delay ms when the random value is $random', async ({ random, delay }) => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(random)
    setMockNetwork({ minDelay: 200, maxDelay: 1000 })
    const onDone = vi.fn()
    void getTemples().then(onDone)

    await vi.advanceTimersByTimeAsync(delay - 1)
    expect(onDone).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(onDone).toHaveBeenCalledOnce()
  })

  test('fails only when the random value is below the failure rate', async () => {
    setMockNetwork({ failureRate: 0.1 })
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.09)
    await expect(getTemples()).rejects.toThrow('did not respond')
    random.mockReturnValue(0.1)
    await expect(getTemples()).resolves.toHaveLength(2)
  })

  test('fails 10% of calls when no rate is set', async () => {
    vi.stubEnv('VITE_API_FAILURE_RATE', undefined)
    vi.resetModules()
    const freshApi = await import('./mockApi')
    freshApi.setMockNetwork({ minDelay: 0, maxDelay: 0 })

    const random = vi.spyOn(Math, 'random').mockReturnValue(0.09)
    await expect(freshApi.getTemples()).rejects.toThrow('did not respond')
    random.mockReturnValue(0.1)
    await expect(freshApi.getTemples()).resolves.toHaveLength(2)
  })

  test('a failed call changes nothing', async () => {
    const order = await createOrder(buildRequest())
    const before = await getOrders(everyOrder)

    setMockNetwork({ failureRate: 1 })
    await expect(createOrder(buildRequest())).rejects.toThrow()
    await expect(cancelOrder(order.id)).rejects.toThrow()

    setMockNetwork({ failureRate: 0 })
    expect(await getOrders(everyOrder)).toEqual(before)
  })
})

test('every temple has 8 to 10 items, some inactive, and at least 2 counters', async () => {
  for (const temple of await getTemples()) {
    const items = await getItems(temple.id)
    expect(items.length).toBeGreaterThanOrEqual(8)
    expect(items.length).toBeLessThanOrEqual(10)
    expect(items.some((item) => !item.isActive)).toBe(true)
    expect((await getCounters(temple.id)).length).toBeGreaterThanOrEqual(2)
  }
})

describe('createOrder', () => {
  test('works out the total from its own prices', async () => {
    const order = await createOrder(buildRequest())
    expect(order).toMatchObject({ total: 250, status: 'Placed', counterName: 'Pampa Counter' })
  })

  test('returns the same order when a request is repeated', async () => {
    const request = buildRequest()
    const { total } = await getOrders(everyOrder)
    const [first, second] = await Promise.all([createOrder(request), createOrder(request)])
    expect(second).toEqual(first)
    expect((await getOrders(everyOrder)).total).toBe(total + 1)
  })

  test.each<[string, Partial<CreateOrderRequest>, string]>([
    ['no items', { lines: [] }, 'no items'],
    ['an unknown item', { lines: [{ itemId: 'missing', quantity: 1 }] }, 'not available'],
    ['an inactive item', { lines: [{ itemId: 'sab-aval', quantity: 1 }] }, 'not available'],
    ["another temple's item", { lines: [{ itemId: 'ett-ada', quantity: 1 }] }, 'not available'],
    ['a zero quantity', { lines: [{ itemId: 'sab-appam', quantity: 0 }] }, 'at least 1'],
    ["another temple's counter", { counterId: 'ett-east' }, 'does not belong'],
    ['an unknown temple', { templeId: 'missing' }, 'not found'],
    ['a past date', { collectionDate: format(subDays(new Date(), 1), 'yyyy-MM-dd') }, 'today or later'],
    ['an invalid date', { collectionDate: '' }, 'today or later'],
  ])('rejects %s', async (_, changes, message) => {
    await expect(createOrder(buildRequest(changes))).rejects.toThrow(message)
  })
})

describe('getOrders', () => {
  test('starts with 50 orders and returns them in pages', async () => {
    vi.resetModules()
    const freshApi = await import('./mockApi')
    freshApi.setMockNetwork({ failureRate: 0, minDelay: 0, maxDelay: 0 })
    const all = await freshApi.getOrders(everyOrder)
    const second = await freshApi.getOrders({ page: 2, pageSize: 20 })
    const last = await freshApi.getOrders({ page: 3, pageSize: 20 })

    expect(all.total).toBe(50)
    expect(second).toEqual({ orders: all.orders.slice(20, 40), total: 50 })
    expect(last.orders).toHaveLength(10)
  })

  test('combines the date, status and partial phone filters', async () => {
    const collectionDate = format(addDays(new Date(), 60), 'yyyy-MM-dd')
    const order = await createOrder(buildRequest({ collectionDate, phone: '9000077777' }))
    const matching = { ...everyOrder, date: collectionDate, status: 'Placed', phone: '77777' } as const

    expect(await getOrders(matching)).toEqual({ orders: [order], total: 1 })
    expect((await getOrders({ ...matching, date: today })).total).toBe(0)
    expect((await getOrders({ ...matching, status: 'Cancelled' })).total).toBe(0)
    expect((await getOrders({ ...matching, phone: '88888' })).total).toBe(0)
  })
})

test('cancelOrder cancels a placed order once and rejects an unknown one', async () => {
  const { id } = await createOrder(buildRequest())
  expect(await cancelOrder(id)).toMatchObject({ id, status: 'Cancelled' })
  await expect(cancelOrder(id)).rejects.toThrow('Only placed orders')
  await expect(cancelOrder('missing')).rejects.toThrow('not found')
})
