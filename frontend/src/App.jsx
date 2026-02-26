import { useAuth } from './context/AuthContext'
import { DashboardLayout } from './layouts/DashboardLayout'
import { Login } from './pages/Login'
import { Loader } from './components/Loader'

function App() {
  const { loading, user } = useAuth()

  if (loading) {
    return <Loader fullScreen />
  }

  if (!user) {
    return <Login />
  }

  return <DashboardLayout />
}

export default App