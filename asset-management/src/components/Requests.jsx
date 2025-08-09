import { useState, useEffect } from 'react'
import './Requests.css'
import { requestsAPI } from '../services/api'

function Requests({ currentUser }) {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [rejectionCounts, setRejectionCounts] = useState({})

  useEffect(() => {
    fetchAllRequests()
  }, [])

  const fetchAllRequests = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await requestsAPI.getAllRequests()
      setRequests(response.data)
      
      // Calculate rejection counts for each asset
      const counts = {}
      const assetIds = [...new Set(response.data.map(request => request.asset_id))]
      
      // Get rejection counts for each unique asset
      for (const assetId of assetIds) {
        try {
          const rejectionResponse = await requestsAPI.getAssetRejectionCount(assetId)
          counts[assetId] = rejectionResponse.data.rejectionCount
        } catch (err) {
          console.error(`Error fetching rejection count for asset ${assetId}:`, err)
          counts[assetId] = 0
        }
      }
      
      setRejectionCounts(counts)
    } catch (err) {
      console.error('Error fetching requests:', err)
      setError('Failed to load requests')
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

  const handleRequestAgain = async (requestId) => {
    // Check if this asset has been rejected twice
    const request = requests.find(req => req.id === requestId)
    if (rejectionCounts[request.asset_id] >= 2) {
      alert('You cannot request this asset again as it has been rejected twice.')
      return
    }

    if (!window.confirm('Are you sure you want to request this asset again?')) {
      return
    }

    try {
      const response = await requestsAPI.getRequestDetails(requestId)
      const originalRequest = response.data
      await requestsAPI.createRequest({
        asset_id: originalRequest.asset_id,
        reason: originalRequest.reason,
        priority: originalRequest.priority
      })
      alert('Request submitted successfully!')
      fetchAllRequests() // Refresh the requests list
    } catch (err) {
      console.error('Error creating new request:', err)
      alert(err.response?.data?.message || 'Failed to create new request')
    }
  }

  const closeDetailsModal = () => {
    setShowDetailsModal(false)
    setSelectedRequest(null)
  }

  const canRequestAgain = (assetId) => {
    return rejectionCounts[assetId] < 2
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#27ae60'
      case 'pending':
        return '#f39c12'
      case 'rejected':
        return '#e74c3c'
      default:
        return '#666'
    }
  }

  const getStatusBg = (status) => {
    switch (status) {
      case 'approved':
        return 'rgba(39, 174, 96, 0.1)'
      case 'pending':
        return 'rgba(243, 156, 18, 0.1)'
      case 'rejected':
        return 'rgba(231, 76, 60, 0.1)'
      default:
        return 'rgba(102, 102, 102, 0.1)'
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

  if (error) {
    return (
      <div className="requests-container">
        <div className="error-message">
          <h2>Error Loading Requests</h2>
          <p>{error}</p>
          <button onClick={fetchAllRequests} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="requests-container">
      <div className="requests-header">
        <h1>My Requests</h1>
        <p>Track all your asset requests and their current status</p>
      </div>

      <div className="requests-stats">
        <div className="stat-item">
          <span className="stat-number">{requests.length}</span>
          <span className="stat-label">Total Requests</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.status === 'pending').length}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.status === 'approved').length}</span>
          <span className="stat-label">Approved</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{requests.filter(r => r.status === 'rejected').length}</span>
          <span className="stat-label">Rejected</span>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-message">Loading requests...</div>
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
                      color: getStatusColor(request.status),
                      backgroundColor: getStatusBg(request.status)
                    }}
                  >
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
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
                
                {request.status === 'approved' && (
                  <div className="detail-row">
                    <span className="detail-label">Approved Date:</span>
                    <span className="detail-value">{formatDate(request.created_at)}</span>
                  </div>
                )}
                
                {request.status === 'rejected' && (
                  <div className="detail-row">
                    <span className="detail-label">Rejected Date:</span>
                    <span className="detail-value">{formatDate(request.created_at)}</span>
                  </div>
                )}

                {request.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{request.reason}</span>
                  </div>
                )}

                {request.status === 'rejected' && request.rejection_reason && (
                  <div className="detail-row">
                    <span className="detail-label">Rejection Reason:</span>
                    <span className="detail-value rejection-reason">{request.rejection_reason}</span>
                  </div>
                )}
              </div>

              <div className="request-actions">
                {request.status === 'pending' && (
                  <button 
                    className="action-btn cancel-btn"
                    onClick={() => handleCancelRequest(request.id)}
                  >
                    Cancel Request
                  </button>
                )}
                {request.status === 'approved' && (
                  <button 
                    className="action-btn primary-btn"
                    onClick={() => handleViewDetails(request.id)}
                  >
                    View Details
                  </button>
                )}
                {request.status === 'rejected' && (
                  <button 
                    className={`action-btn ${canRequestAgain(request.asset_id) ? 'primary-btn' : 'disabled-btn'}`}
                    onClick={() => handleRequestAgain(request.id)}
                    disabled={!canRequestAgain(request.asset_id)}
                  >
                    {canRequestAgain(request.asset_id) ? 'Request Again' : 'Cannot Request Again'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && requests.length === 0 && (
        <div className="no-requests">
          <div className="no-requests-icon">📋</div>
          <h3>No requests found</h3>
          <p>You haven't made any asset requests yet</p>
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
                {selectedRequest.status === 'rejected' && selectedRequest.rejection_reason && (
                  <div className="detail-row">
                    <span className="detail-label">Rejection Reason:</span>
                    <span className="detail-value rejection-reason">{selectedRequest.rejection_reason}</span>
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

export default Requests 