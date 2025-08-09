import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true, // Important: This sends cookies for session-based auth
  headers: {
    'Content-Type': 'application/json',
  },
});

// Authentication API functions
export const authAPI = {
  // Sign up a new user
  signup: (userData) => api.post('/signup', userData),
  
  // Login with email/password
  login: (credentials) => api.post('/login', credentials),
  
  // Logout user
  logout: () => api.get('/logout'),
  
  // Get current user info
  getCurrentUser: () => api.get('/user'),
  
  // Google OAuth login
  googleLogin: () => window.location.href = 'http://localhost:5000/auth/google',
};

// Assets API functions
export const assetsAPI = {
  // Get all assets
  getAllAssets: () => api.get('/api/assets'),
};

// Requests API functions
export const requestsAPI = {
  // Get all requests for the logged-in user
  getAllRequests: () => api.get('/api/requests'),
  
  // Get pending requests
  getPendingRequests: () => api.get('/api/requests/pending'),
  
  // Get approved requests
  getApprovedRequests: () => api.get('/api/requests/approved'),
  
  // Get rejected requests
  getRejectedRequests: () => api.get('/api/requests/rejected'),
  
  // Create a new request
  createRequest: (requestData) => api.post('/api/requests', requestData),
  
  // Update request status (admin)
  updateRequestStatus: (requestId, statusData) => api.put(`/api/requests/${requestId}/status`, statusData),
  
  // Cancel a pending request
  cancelRequest: (requestId) => api.delete(`/api/requests/${requestId}`),
  
  // Mark approved request as picked up
  markAsPickedUp: (requestId) => api.put(`/api/requests/${requestId}/pickup`),
  
  // Get detailed information about a specific request
  getRequestDetails: (requestId) => api.get(`/api/requests/${requestId}`),
  
  // Get rejection count for a specific asset
  getAssetRejectionCount: (assetId) => api.get(`/api/requests/asset/${assetId}/rejection-count`),
};

// Dashboard API functions
export const dashboardAPI = {
  // Get dashboard statistics
  getStats: () => api.get('/api/dashboard/stats'),
};

// Admin API functions
export const adminAPI = {
  // Get all requests (admin only)
  getAllRequests: () => api.get('/api/admin/requests'),
};

// Chat API
export const chatAPI = {
  send: (messages) => api.post('/api/chat', { messages }),
};

// Example usage functions
export const exampleUsage = {
  // Example: Get all assets
  fetchAssets: async () => {
    try {
      const response = await assetsAPI.getAllAssets();
      console.log('Assets:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching assets:', error);
      throw error;
    }
  },
  
  // Example: Get user's requests
  fetchUserRequests: async () => {
    try {
      const response = await requestsAPI.getAllRequests();
      console.log('User requests:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching requests:', error);
      throw error;
    }
  },
  
  // Example: Login user
  loginUser: async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      console.log('Login successful:', response.data);
      return response.data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },
  
  // Example: Create a request
  createAssetRequest: async (assetId, reason) => {
    try {
      const response = await requestsAPI.createRequest({ asset_id: assetId, reason });
      console.log('Request created:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating request:', error);
      throw error;
    }
  },
  
  // Example: Get dashboard stats
  fetchDashboardStats: async () => {
    try {
      const response = await dashboardAPI.getStats();
      console.log('Dashboard stats:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },
};

export default api; 