import { orderSchema } from './orderSchema'

const details = {
  devoteeName: ' Test Devotee ',
  phone: '9000012345',
  counterId: 'sab-pampa',
  collectionDate: '2027-01-10',
}

afterEach(() => {
  vi.useRealTimers()
})

test.each(['9000012345', '+919000012345', '+91 90000 12345', '90000 12345'])(
  'turns %s into ten digits and trims the name',
  (phone) => {
    vi.setSystemTime(new Date(2027, 0, 10))
    expect(orderSchema.parse({ ...details, phone })).toEqual({ ...details, devoteeName: 'Test Devotee' })
  },
)

test('uses the local day at the moment of checking', () => {
  vi.setSystemTime(new Date(2027, 0, 10, 0, 5))
  expect(orderSchema.safeParse(details).success).toBe(true)
  expect(orderSchema.safeParse({ ...details, collectionDate: '2027-01-09' }).success).toBe(false)
  expect(orderSchema.safeParse({ ...details, collectionDate: '2027-02-09' }).success).toBe(true)
  expect(orderSchema.safeParse({ ...details, collectionDate: '2027-02-10' }).success).toBe(false)

  vi.setSystemTime(new Date(2027, 0, 11, 0, 5))
  expect(orderSchema.safeParse(details).success).toBe(false)
})
