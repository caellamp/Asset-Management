import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Home.css'
import { dashboardAPI } from '../services/api'

function Home({ currentUser }) {
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await dashboardAPI.getStats()
      setStats(response.data)
    } catch (err) {
      console.error('Error fetching dashboard stats:', err)
      setError('Failed to load dashboard statistics')
    } finally {
      setIsLoading(false)
    }
  }

  const StatCard = ({ title, value, icon, color, bgColor }) => (
    <div className="stat-card" style={{ backgroundColor: bgColor }}>
      <div className="stat-icon" style={{ color: color }}>
        {icon}
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{isLoading ? '...' : value}</h3>
        <p className="stat-title">{title}</p>
      </div>
    </div>
  )

  if (error) {
    return (
      <div className="home-container">
        <div className="error-message">
          <h2>Error Loading Dashboard</h2>
          <p>{error}</p>
          <button onClick={fetchDashboardStats} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>Welcome back, {currentUser?.name}!</h1>
        <p>Here's an overview of your asset requests</p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Requests"
          value={stats.totalRequests}
          icon="📊"
          color="#667eea"
          bgColor="rgba(102, 126, 234, 0.1)"
        />
        <StatCard
          title="Pending Requests"
          value={stats.pendingRequests}
          icon="⏳"
          color="#f39c12"
          bgColor="rgba(243, 156, 18, 0.1)"
        />
        <StatCard
          title="Approved Requests"
          value={stats.approvedRequests}
          icon="✅"
          color="#27ae60"
          bgColor="rgba(39, 174, 96, 0.1)"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.rejectedRequests}
          icon="❌"
          color="#e74c3c"
          bgColor="rgba(231, 76, 60, 0.1)"
        />
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/assets" className="action-card">
            <div className="action-icon">📦</div>
            <h3>View Assets</h3>
            <p>Browse available assets</p>
          </Link>
          <Link to="/assets" className="action-card">
            <div className="action-icon">📝</div>
            <h3>New Request</h3>
            <p>Submit a new asset request</p>
          </Link>
          <Link to="/requests" className="action-card">
            <div className="action-icon">📋</div>
            <h3>My Requests</h3>
            <p>View all your requests</p>
          </Link>
          <Link to="/pending" className="action-card">
            <div className="action-icon">⏳</div>
            <h3>Pending</h3>
            <p>Check pending requests</p>
          </Link>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {isLoading ? (
            <div className="loading-message">Loading recent activity...</div>
          ) : stats.totalRequests === 0 ? (
            <div className="no-activity">
              <div className="no-activity-icon">📋</div>
              <h3>No activity yet</h3>
              <p>Start by requesting an asset to see your activity here</p>
            </div>
          ) : (
            <>
              {stats.approvedRequests > 0 && (
                <div className="activity-item">
                  <div className="activity-icon approved">✅</div>
                  <div className="activity-content">
                    <h4>Requests Approved</h4>
                    <p>You have {stats.approvedRequests} approved request{stats.approvedRequests !== 1 ? 's' : ''}</p>
                    <span className="activity-time">Recently</span>
                  </div>
                </div>
              )}
              {stats.pendingRequests > 0 && (
                <div className="activity-item">
                  <div className="activity-icon pending">⏳</div>
                  <div className="activity-content">
                    <h4>Requests Pending</h4>
                    <p>You have {stats.pendingRequests} pending request{stats.pendingRequests !== 1 ? 's' : ''} under review</p>
                    <span className="activity-time">Recently</span>
                  </div>
                </div>
              )}
              {stats.rejectedRequests > 0 && (
                <div className="activity-item">
                  <div className="activity-icon rejected">❌</div>
                  <div className="activity-content">
                    <h4>Requests Rejected</h4>
                    <p>You have {stats.rejectedRequests} rejected request{stats.rejectedRequests !== 1 ? 's' : ''}</p>
                    <span className="activity-time">Recently</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Home 