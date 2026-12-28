import { useState, useEffect } from 'react'
import { AuthContext } from './AuthContext'
import API from '../services/api'

export function AuthProvider({ children }) {
const [user, setUser] = useState(null)
const [loading, setLoading] = useState(true)

useEffect(() => {
const verifyUser = async () => {
const token = localStorage.getItem('nexus_token')

  if (!token) {
    setLoading(false)
    return
  }

  try {
    const response = await API.get('/auth/profile')

    setUser(response.data.user)

    localStorage.setItem(
      'nexus_user',
      JSON.stringify(response.data.user)
    )
  } catch (error) {
    console.error(
      'Session verification failed:',
      error.response?.data || error.message
    )

    localStorage.removeItem('nexus_token')
    localStorage.removeItem('nexus_user')
    setUser(null)
  } finally {
    setLoading(false)
  }
}

verifyUser()

}, [])

const login = (authData) => {
localStorage.setItem('nexus_token', authData.token)
localStorage.setItem('nexus_user', JSON.stringify(authData.user))
setUser(authData.user)
}

const logout = () => {
localStorage.removeItem('nexus_token')
localStorage.removeItem('nexus_user')
setUser(null)
}

return (
<AuthContext.Provider value={{ user, login, logout, loading }}>
{children}
</AuthContext.Provider>
)
}