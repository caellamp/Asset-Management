import { useState, useEffect } from 'react'
import './Requests.css'
import { adminAPI, requestsAPI } from '../services/api'

function Admin({ currentUser }) {
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [showActionModal, setShowActionModal] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [actionType, setActionType] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchAllRequests()
  }, [])

  const fetchAllRequests = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await adminAPI.getAllRequests()
      setRequests(response.data)
    } catch (err) {
      console.error('Error fetching all requests:', err)
      setError('Failed to load requests')
    } finally {
      setIsLoading(false)
    }
  }

  const handleAction = (request, type) => {
    setSelectedRequest(request)
    setActionType(type)
    setShowActionModal(true)
    if (type === 'reject') {
      setRejectionReason('')
    }
  }

  const handleViewDetails = (request) => {
    setSelectedRequest(request)
    setShowDetailsModal(true)
  }

  const handleSubmitAction = async () => {
    if (!selectedRequest) return

    setIsSubmitting(true)
    try {
      const statusData = actionType === 'reject' 
        ? { status: 'rejected', rejection_reason: rejectionReason }
        : { status: 'approved' }

      await requestsAPI.updateRequestStatus(selectedRequest.id, statusData)
      
      // Update the local state
      setRequests(prev => prev.map(req => 
        req.id === selectedRequest.id 
          ? { ...req, status: actionType === 'reject' ? 'rejected' : 'approved', rejection_reason: rejectionReason }
          : req
      ))

      alert(`Request ${actionType === 'reject' ? 'rejected' : 'approved'} successfully!`)
      setShowActionModal(false)
      setSelectedRequest(null)
      setActionType('')
      setRejectionReason('')
    } catch (err) {
      console.error('Error updating request status:', err)
      alert(err.response?.data?.message || 'Failed to update request status')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseModal = () => {
    setShowActionModal(false)
    setShowDetailsModal(false)
    setSelectedRequest(null)
    setActionType('')
    setRejectionReason('')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#27ae60'
      case 'pending':
        return '#f39c12'
      case 'rejected':
        return '#e74c3c'
      case 'picked_up':
        return '#9b59b6'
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
      case 'picked_up':
        return 'rgba(155, 89, 182, 0.1)'
      default:
        return 'rgba(102, 102, 102, 0.1)'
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
        <h1>Admin Dashboard</h1>
        <p>Manage all asset requests from users</p>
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
        <div className="loading-message">Loading all requests...</div>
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
                </div>
              </div>

              <div className="request-details">
                <div className="detail-row">
                  <span className="detail-label">Request Date:</span>
                  <span className="detail-value">{formatDate(request.created_at)}</span>
                </div>

                <div className="detail-row">
                  <span className="detail-label">Requested By:</span>
                  <span className="detail-value">{request.user_name} ({request.user_email})</span>
                </div>

                {request.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{request.reason}</span>
                  </div>
                )}

                {request.rejection_reason && (
                  <div className="detail-row">
                    <span className="detail-label">Rejection Reason:</span>
                    <span className="detail-value rejection-reason">{request.rejection_reason}</span>
                  </div>
                )}
              </div>

              <div className="request-actions">
                {request.status === 'pending' && (
                  <>
                    <button 
                      className="action-btn primary-btn"
                      onClick={() => handleAction(request, 'approve')}
                    >
                      Approve
                    </button>
                    <button 
                      className="action-btn cancel-btn"
                      onClick={() => handleAction(request, 'reject')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {request.status !== 'pending' && (
                  <button 
                    className="action-btn primary-btn"
                    onClick={() => handleViewDetails(request)}
                  >
                    View Details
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
          <p>There are no asset requests to manage at the moment</p>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && selectedRequest && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{actionType === 'approve' ? 'Approve Request' : 'Reject Request'}</h2>
              <button onClick={handleCloseModal} className="modal-close">&times;</button>
            </div>
            <div className="modal-body">
              <div className="asset-info">
                <h3>{selectedRequest.asset_name}</h3>
                <p>Requested by: {selectedRequest.user_name}</p>
                <p>Asset ID: {selectedRequest.asset_id}</p>
              </div>
              
              {selectedRequest.reason && (
                <div className="form-group">
                  <label>Request Reason:</label>
                  <p className="reason-text">{selectedRequest.reason}</p>
                </div>
              )}

              {actionType === 'reject' && (
                <div className="form-group">
                  <label htmlFor="rejection-reason">Rejection Reason *</label>
                  <textarea
                    id="rejection-reason"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Please provide a reason for rejection..."
                    required
                    rows="4"
                    disabled={isSubmitting}
                  />
                </div>
              )}

              <div className="modal-footer">
                <button 
                  type="button" 
                  onClick={handleCloseModal}
                  className="modal-btn cancel-btn"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  onClick={handleSubmitAction}
                  className={`modal-btn ${actionType === 'approve' ? 'primary-btn' : 'cancel-btn'}`}
                  disabled={isSubmitting || (actionType === 'reject' && !rejectionReason.trim())}
                >
                  {isSubmitting ? 'Processing...' : (actionType === 'approve' ? 'Approve' : 'Reject')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Request Details</h2>
              <button onClick={handleCloseModal} className="modal-close">&times;</button>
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
                  <span className="detail-label">Request Date:</span>
                  <span className="detail-value">{formatDate(selectedRequest.created_at)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Requested By:</span>
                  <span className="detail-value">{selectedRequest.user_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{selectedRequest.user_email}</span>
                </div>
                {selectedRequest.reason && (
                  <div className="detail-row">
                    <span className="detail-label">Reason:</span>
                    <span className="detail-value">{selectedRequest.reason}</span>
                  </div>
                )}
                {selectedRequest.rejection_reason && (
                  <div className="detail-row">
                    <span className="detail-label">Rejection Reason:</span>
                    <span className="detail-value rejection-reason">{selectedRequest.rejection_reason}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-btn" onClick={handleCloseModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
   
  )
}

export default Admin 