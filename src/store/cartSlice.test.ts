import type { Item, Temple } from '../api/types'
import cartReducer, { itemAdded, selectCartTotal } from './cartSlice'

test('adding an item again uses its latest price', () => {
  const temple: Temple = { id: 'sabarimala', name: 'Sabarimala Temple' }
  const item: Item = { id: 'sab-aravana', templeId: temple.id, name: 'Aravana', price: 100, isActive: true }
  const saved = cartReducer(undefined, itemAdded({ temple, item }))
  const cart = cartReducer(saved, itemAdded({ temple, item: { ...item, price: 120 } }))
  expect(selectCartTotal({ cart })).toBe(240)
})
