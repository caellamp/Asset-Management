import { useState, useEffect } from 'react'
import './Requests.css'
import { requestsAPI } from '../services/api'

function Approved({ currentUser }) {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchApprovedRequests()
  }, [])

  const fetchApprovedRequests = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await requestsAPI.getApprovedRequests()
      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching approved requests:', err)
      setError('Failed to load approved requests')
    } finally {
      setIsLoading(false)
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#e74c3c'
      case 'medium':
        return '#f39c12'
      case 'low':
        return '#27ae60'
      default:
        return '#666'
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const handleViewDetails = async (requestId) => {
    try {
      const response = await requestsAPI.getRequestDetails(requestId)
      setSelectedRequest(response.data)
      setShowDetailsModal(true)
    } catch (err) {
      console.error('Error fetching request details:', err)
      alert('Failed to load request details')
    }
  }

  const handleMarkAsPickedUp = async (requestId) => {
    if (!window.confirm('Are you sure you want to mark this asset as picked up? This will make the asset unavailable for other users.')) {
      return
    }

    try {
      await requestsAPI.markAsPickedUp(requestId)
      alert('Asset marked as picked up successfully!')
      // Refresh the requests list
      fetchApprovedRequests()
    } catch (err) {
      console.error('Error marking asset as picked up:', err)
      alert(err.response?.data?.message || 'Failed to mark asset as picked up')
    }
  }

  const closeDetailsModal = () => {
    setShowDetailsModal(false)
    setSelectedRequest(null)
  }

  if (error) {
    return (
      <div className="requests-container">
        <div className="error-message">
          <h2>Error Loading Approved Requests</h2>
          <p>{error}</p>
          <button onClick={fetchApprovedRequests} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="requests-container">
      <div className="requests-header">
        <h1>Approved Requests</h1>
        <p>Your requests that have been approved and are ready for pickup</p>
      </div>

      <div className="requests-stats">
        <div className="stat-item">
          <span className="stat-number">{requests.length}</span>
          <span className="stat-label">Approved Requests</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.priority === 'high').length}</span>
          <span className="stat-label">High Priority</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.priority === 'medium').length}</span>
          <span className="stat-label">Medium Priority</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.priority === 'low').length}</span>
          <span className="stat-label">Low Priority</span>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-message">Loading approved requests...</div>
      ) : (
        <div className="requests-list">
          {requests.map(request => (
            <div key={request.id} className="request-card">
              <div className="request-header">
                <div className="request-info">
                  <h3 className="asset-name">{request.asset_name}</h3>
                  <span className="asset-category">Asset ID: {request.asset_id}</span>
                </div>
                <div className="request-status">
                  <span 
                    className="status-badge"
                    style={{
                      color: '#27ae60',
                      backgroundColor: 'rgba(39, 174, 96, 0.1)'
                    }}
                  >
                    Approved
                  </span>
                  <span 
                    className="priority-badge"
                    style={{ color: getPriorityColor(request.priority || 'medium') }}
                  >
                    {request.priority ? request.priority.charAt(0).toUpperCase() + request.priority.slice(1) : 'Medium'} Priority
                  </span>
                </div>
              </div>

              <div className="request-details">
                <div className="detail-row">
                  <span className="detail-label">Request Date:</span>
                  <span className="detail-value">{formatDate(request.created_at)}</span>
                </div>
                
                <div className="detail-row">
                  <span className="detail-label">Approved Date:</span>
                  <span className="detail-value">{formatDate(request.created_at)}</span>
                </div>

                {request.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{request.reason}</span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="detail-label">Requested By:</span>
                  <span className="detail-value">{request.user_name}</span>
                </div>
              </div>

              <div className="request-actions">
                <button 
                  className="action-btn primary-btn"
                  onClick={() => handleViewDetails(request.id)}
                >
                  View Details
                </button>
                <button 
                  className="action-btn primary-btn"
                  onClick={() => handleMarkAsPickedUp(request.id)}
                >
                  Mark as Picked Up
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && requests.length === 0 && (
        <div className="no-requests">
          <div className="no-requests-icon">✅</div>
          <h3>No approved requests</h3>
          <p>You don't have any approved requests at the moment</p>
        </div>
      )}

      {/* Request Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Request Details</h2>
              <button onClick={closeDetailsModal} className="close-btn">&times;</button>
            </div>
            <div className="modal-body">
              <div className="request-detail-info">
                <h3>{selectedRequest.asset_name}</h3>
                <p><strong>Asset ID:</strong> {selectedRequest.asset_id}</p>
                <p><strong>Status:</strong> 
                  <span style={{ 
                    color: '#27ae60', 
                    backgroundColor: 'rgba(39, 174, 96, 0.1)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    marginLeft: '8px'
                  }}>
                    {selectedRequest.status.toUpperCase()}
                  </span>
                </p>
                <p><strong>Priority:</strong> 
                  <span style={{ 
                    color: getPriorityColor(selectedRequest.priority),
                    marginLeft: '8px'
                  }}>
                    {selectedRequest.priority ? selectedRequest.priority.charAt(0).toUpperCase() + selectedRequest.priority.slice(1) : 'Medium'} Priority
                  </span>
                </p>
                <p><strong>Request Date:</strong> {formatDate(selectedRequest.created_at)}</p>
                <p><strong>Requested By:</strong> {selectedRequest.user_name}</p>
                <p><strong>Email:</strong> {selectedRequest.user_email}</p>
                {selectedRequest.reason && (
                  <p><strong>Reason:</strong> {selectedRequest.reason}</p>
                )}
                <p><strong>Asset Available:</strong> {selectedRequest.is_available ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Approved 