import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { z } from 'zod'
import type { Item, Temple } from '../api/types'

export const MAX_QUANTITY = 20

export const cartSchema = z.object({
  temple: z.object({ id: z.string(), name: z.string() }).nullable(),
  lines: z.array(
    z.object({
      itemId: z.string(),
      name: z.string(),
      price: z.number().int().positive(),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  ),
})

export type Cart = z.infer<typeof cartSchema>

const emptyCart: Cart = { temple: null, lines: [] }

const cartSlice = createSlice({
  name: 'cart',
  initialState: emptyCart,
  reducers: {
    itemAdded(cart, { payload }: PayloadAction<{ temple: Temple; item: Item }>) {
      const { temple, item } = payload
      if (cart.temple?.id !== temple.id) {
        cart.temple = temple
        cart.lines = []
      }
      const line = cart.lines.find(({ itemId }) => itemId === item.id)
      if (!line) {
        cart.lines.push({ itemId: item.id, name: item.name, price: item.price, quantity: 1 })
        return
      }
      line.price = item.price
      if (line.quantity < MAX_QUANTITY) line.quantity += 1
    },
    quantityChanged(cart, { payload }: PayloadAction<{ itemId: string; quantity: number }>) {
      const line = cart.lines.find(({ itemId }) => itemId === payload.itemId)
      if (line && payload.quantity >= 1 && payload.quantity <= MAX_QUANTITY) {
        line.quantity = payload.quantity
      }
    },
    itemRemoved(cart, { payload: itemId }: PayloadAction<string>) {
      cart.lines = cart.lines.filter((line) => line.itemId !== itemId)
    },
    cartCleared() {
      return emptyCart
    },
  },
  selectors: {
    selectCart: (cart) => cart,
    selectCartCount: (cart) => cart.lines.reduce((sum, line) => sum + line.quantity, 0),
    selectCartTotal: (cart) => cart.lines.reduce((sum, line) => sum + line.price * line.quantity, 0),
  },
})

export const { itemAdded, quantityChanged, itemRemoved, cartCleared } = cartSlice.actions
export const { selectCart, selectCartCount, selectCartTotal } = cartSlice.selectors
export default cartSlice.reducer
