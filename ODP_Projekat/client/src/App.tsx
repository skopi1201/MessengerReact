import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import MessagesPage from './pages/MessagesPage'
import ContactsPage from './pages/ContactsPage'
import ProfilePage from './pages/ProfilePage'
import NotFound from './pages/NotFound'
import { AuthProvider, useAuth } from './context/AuthContext'

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { token } = useAuth(); if (!token) return <Navigate to="/login" replace />; return children
}
export default function App() {
  return (<AuthProvider>
    <Routes>
      <Route path="/login" element={<LoginPage/>}/>
      <Route path="/" element={<ProtectedRoute><MessagesPage/></ProtectedRoute>} />
      <Route path="/messages" element={<ProtectedRoute><MessagesPage/></ProtectedRoute>} />
      <Route path="/contacts" element={<ProtectedRoute><ContactsPage/></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage/></ProtectedRoute>} />
      <Route path="*" element={<NotFound/>} />
    </Routes>
  </AuthProvider>)
}
