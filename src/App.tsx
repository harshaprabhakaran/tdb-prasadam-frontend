import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import CartPage from './pages/CartPage'
import ConfirmationPage from './pages/ConfirmationPage'
import ItemsPage from './pages/ItemsPage'
import OrdersPage from './pages/OrdersPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ItemsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="confirmation" element={<ConfirmationPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
