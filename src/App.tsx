import { Navigate, Route, Routes } from "react-router"
import MainLayout from "./layout/MainLayout"
import Login from "./pages/auth/login/login"

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/main-layout" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/main-layout" element={<MainLayout />} />
      {/* Noma'lum manzillar dashboard ga qaytariladi */}
      <Route path="*" element={<Navigate to="/main-layout" replace />} />
    </Routes>
  )
}

export default App
