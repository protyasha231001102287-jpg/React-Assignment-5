import { createContext, useContext, useReducer } from 'react'

const CartContext = createContext(null)

const initialState = {
  items: [
    { id: 'marlow-mug', quantity: 1 },
    { id: 'everyday-tote', quantity: 1 },
  ],
  coupon: null,
  couponError: '',
}

const coupons = {
  SAVE10: 10,
  SAVE20: 20,
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existingItem = state.items.find((item) => item.id === action.id)
      const items = existingItem
        ? state.items.map((item) =>
            item.id === action.id ? { ...item, quantity: item.quantity + 1 } : item,
          )
        : [...state.items, { id: action.id, quantity: 1 }]
      return { ...state, items }
    }
    case 'remove': {
      const items = state.items.filter((item) => item.id !== action.id)
      return {
        ...state,
        items,
        coupon: items.length ? state.coupon : null,
        couponError: items.length ? state.couponError : '',
      }
    }
    case 'set-quantity':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, quantity: Math.max(1, action.quantity) } : item,
        ),
      }
    case 'apply-coupon': {
      const code = action.code.trim().toUpperCase()
      if (!coupons[code]) {
        return { ...state, coupon: null, couponError: 'That code didn’t work. Try SAVE10 or SAVE20.' }
      }
      return { ...state, coupon: { code, discount: coupons[code] }, couponError: '' }
    }
    case 'remove-coupon':
      return { ...state, coupon: null, couponError: '' }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
