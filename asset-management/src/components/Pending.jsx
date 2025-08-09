import { useState, useEffect } from 'react'
import './Requests.css'
import { requestsAPI } from '../services/api'

function Pending({ currentUser }) {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchPendingRequests()
  }, [])

  const fetchPendingRequests = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await requestsAPI.getPendingRequests()
      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching pending requests:', err)
      setError('Failed to load pending requests')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return
    }

    try {
      await requestsAPI.cancelRequest(requestId)
      // Remove the cancelled request from the list
      setRequests(prev => prev.filter(req => req.id !== requestId))
      alert('Request cancelled successfully')
    } catch (err) {
      console.error('Error cancelling request:', err)
      alert(err.response?.data?.message || 'Failed to cancel request')
    }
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

  const closeDetailsModal = () => {
    setShowDetailsModal(false)
    setSelectedRequest(null)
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

  if (error) {
    return (
      <div className="requests-container">
        <div className="error-message">
          <h2>Error Loading Pending Requests</h2>
          <p>{error}</p>
          <button onClick={fetchPendingRequests} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="requests-container">
      <div className="requests-header">
        <h1>Pending Requests</h1>
        <p>Your requests that are currently under review</p>
      </div>

      <div className="requests-stats">
        <div className="stat-item">
          <span className="stat-number">{requests.length}</span>
          <span className="stat-label">Pending Requests</span>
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
        <div className="loading-message">Loading pending requests...</div>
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
                      color: '#f39c12',
                      backgroundColor: 'rgba(243, 156, 18, 0.1)'
                    }}
                  >
                    Pending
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

                {request.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{request.reason}</span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">Under Review</span>
                </div>
              </div>

              <div className="request-actions">
                <button 
                  className="action-btn cancel-btn"
                  onClick={() => handleCancelRequest(request.id)}
                >
                  Cancel Request
                </button>
                <button 
                  className="action-btn primary-btn"
                  onClick={() => handleViewDetails(request.id)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && requests.length === 0 && (
        <div className="no-requests">
          <div className="no-requests-icon">⏳</div>
          <h3>No pending requests</h3>
          <p>You don't have any requests currently under review</p>
        </div>
      )}

      {/* Request Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="modal-overlay" onClick={closeDetailsModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Request Details</h2>
              <button className="modal-close" onClick={closeDetailsModal}>×</button>
            </div>
            <div className="modal-body">
              <div className="request-detail-info">
                <div className="detail-row">
                  <span className="detail-label">Asset:</span>
                  <span className="detail-value">{selectedRequest.asset_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Asset ID:</span>
                  <span className="detail-value">{selectedRequest.asset_id}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Status:</span>
                  <span className="detail-value">{selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Priority:</span>
                  <span className="detail-value">{selectedRequest.priority ? selectedRequest.priority.charAt(0).toUpperCase() + selectedRequest.priority.slice(1) : 'Medium'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Request Date:</span>
                  <span className="detail-value">{formatDate(selectedRequest.created_at)}</span>
                </div>
                {selectedRequest.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{selectedRequest.reason}</span>
                  </div>
                )}
                <div className="detail-row">
                  <span className="detail-label">Asset Available:</span>
                  <span className="detail-value">{selectedRequest.is_available ? 'Yes' : 'No'}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn" onClick={closeDetailsModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Pending 