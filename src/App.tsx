import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ItemsPage from './pages/ItemsPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ItemsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
