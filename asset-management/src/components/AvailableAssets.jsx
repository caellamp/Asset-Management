import { useState, useEffect } from 'react'
import './AvailableAssets.css'
import { assetsAPI, requestsAPI } from '../services/api'

function AvailableAssets() {
  const [assets, setAssets] = useState([])
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState(null)
  const [requestForm, setRequestForm] = useState({
    reason: '',
    priority: 'medium'
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchAssets()
  }, [])

  const fetchAssets = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await assetsAPI.getAllAssets()
      setAssets(response.data)
    } catch (err) {
      console.error('Error fetching assets:', err)
      setError('Failed to load assets')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRequestAsset = (asset) => {
    setSelectedAsset(asset)
    setShowRequestModal(true)
  }

  const handleSubmitRequest = async (e) => {
    e.preventDefault()
    
    if (!requestForm.reason.trim()) {
      alert('Please provide a reason for your request')
      return
    }

    setIsSubmitting(true)
    try {
      await requestsAPI.createRequest({
        asset_id: selectedAsset.id,
        reason: requestForm.reason,
        priority: requestForm.priority
      })
      
      alert('Request submitted successfully!')
      setShowRequestModal(false)
      setSelectedAsset(null)
      setRequestForm({ reason: '', priority: 'medium' })
    } catch (err) {
      console.error('Error creating request:', err)
      alert(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCloseModal = () => {
    setShowRequestModal(false)
    setSelectedAsset(null)
    setRequestForm({ reason: '', priority: 'medium' })
  }

  const filteredAssets = assets.filter(asset => {
    const matchesFilter = filter === 'all' || 
      (filter === 'available' && asset.is_available) ||
      (filter === 'unavailable' && !asset.is_available)
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const getStatusColor = (isAvailable) => {
    return isAvailable ? '#27ae60' : '#e74c3c'
  }

  const getStatusBg = (isAvailable) => {
    return isAvailable ? 'rgba(39, 174, 96, 0.1)' : 'rgba(231, 76, 60, 0.1)'
  }

  if (error) {
    return (
      <div className="assets-container">
        <div className="error-message">
          <h2>Error Loading Assets</h2>
          <p>{error}</p>
          <button onClick={fetchAssets} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="assets-container">
      <div className="assets-header">
        <h1>Available Assets</h1>
        <p>Browse and request available assets from the inventory</p>
      </div>

      <div className="assets-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search assets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'available' ? 'active' : ''}`}
            onClick={() => setFilter('available')}
          >
            Available
          </button>
          <button
            className={`filter-btn ${filter === 'unavailable' ? 'active' : ''}`}
            onClick={() => setFilter('unavailable')}
          >
            Unavailable
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-message">Loading assets...</div>
      ) : (
        <div className="assets-grid">
          {filteredAssets.map(asset => (
            <div key={asset.id} className="asset-card">
              <div className="asset-header">
                <h3 className="asset-name">{asset.name}</h3>
                <span 
                  className="asset-status"
                  style={{
                    color: getStatusColor(asset.is_available),
                    backgroundColor: getStatusBg(asset.is_available)
                  }}
                >
                  {asset.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              
              <div className="asset-category">
                <span className="category-tag">Asset ID: {asset.id}</span>
              </div>
              
              <p className="asset-description">
                {asset.description || 'No description available'}
              </p>
              
              <div className="asset-location">
                <span className="location-icon">📍</span>
                <span>{asset.location || 'Location not specified'}</span>
              </div>
              
              <button 
                className={`request-btn ${!asset.is_available ? 'disabled' : ''}`}
                disabled={!asset.is_available}
                onClick={() => handleRequestAsset(asset)}
              >
                {asset.is_available ? 'Request Asset' : 'Currently Unavailable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {!isLoading && filteredAssets.length === 0 && (
        <div className="no-assets">
          <div className="no-assets-icon">🔍</div>
          <h3>No assets found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Request Modal */}
      {showRequestModal && selectedAsset && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Request Asset</h2>
              <button onClick={handleCloseModal} className="close-btn">&times;</button>
            </div>
            <div className="modal-body">
              <div className="asset-info">
                <h3>{selectedAsset.name}</h3>
                <p>Asset ID: {selectedAsset.id}</p>
              </div>
              <form onSubmit={handleSubmitRequest}>
                <div className="form-group">
                  <label htmlFor="priority">Priority *</label>
                  <select
                    id="priority"
                    value={requestForm.priority}
                    onChange={(e) => setRequestForm({ ...requestForm, priority: e.target.value })}
                    disabled={isSubmitting}
                    required
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="reason">Reason for Request *</label>
                  <textarea
                    id="reason"
                    value={requestForm.reason}
                    onChange={(e) => setRequestForm({ ...requestForm, reason: e.target.value })}
                    placeholder="Please explain why you need this asset..."
                    required
                    rows="4"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="modal-actions">
                  <button 
                    type="button" 
                    onClick={handleCloseModal}
                    className="cancel-btn"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AvailableAssets 