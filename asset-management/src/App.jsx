import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { authAPI } from './services/api'

// Components
import Login from './components/Login'
import SignUp from './components/SignUp'
import Home from './components/Home'
import AvailableAssets from './components/AvailableAssets'
import Requests from './components/Requests'
import Pending from './components/Pending'
import Approved from './components/Approved'
import Rejected from './components/Rejected'
import Admin from './components/Admin'
import Navbar from './components/Navbar'
import Chatbot from './components/Chatbot'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const response = await authAPI.getCurrentUser()
      setCurrentUser(response.data.user)
      setIsLoggedIn(true)
    } catch (error) {
      console.log('User not authenticated')
      setIsLoggedIn(false)
      setCurrentUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = (userData) => {
    setIsLoggedIn(true)
    setCurrentUser(userData)
  }

  const handleLogout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setIsLoggedIn(false)
      setCurrentUser(null)
    }
  }

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <Router>
      <div className="App">
        {isLoggedIn && <Navbar onLogout={handleLogout} currentUser={currentUser} />}
        <main className="main-content">
          <Routes>
            <Route 
              path="/" 
              element={isLoggedIn ? <Navigate to="/home" /> : <Login onLogin={handleLogin} />} 
            />
            <Route 
              path="/login" 
              element={isLoggedIn ? <Navigate to="/home" /> : <Login onLogin={handleLogin} />} 
            />
            <Route 
              path="/signup" 
              element={isLoggedIn ? <Navigate to="/home" /> : <SignUp onLogin={handleLogin} />} 
            />
            <Route 
              path="/home" 
              element={isLoggedIn ? <Home currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/assets" 
              element={isLoggedIn ? <AvailableAssets /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/requests" 
              element={isLoggedIn ? <Requests currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/pending" 
              element={isLoggedIn ? <Pending currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/approved" 
              element={isLoggedIn ? <Approved currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/rejected" 
              element={isLoggedIn ? <Rejected currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/admin" 
              element={isLoggedIn ? <Admin currentUser={currentUser} /> : <Navigate to="/login" />} 
            />
          </Routes>
        </main>
        {isLoggedIn && <Chatbot />}
      </div>
    </Router>
  )
}

export default App
