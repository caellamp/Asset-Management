const express = require('express');
const pool = require('../db');
const { isAuthenticated } = require('../middleware/auth');
const axios = require('axios');

const router = express.Router();

// GET /api/requests — return all requests by the logged-in user
router.get('/requests', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name as asset_name, u.name as user_name 
       FROM requests r 
       JOIN assets a ON r.asset_id = a.id 
       JOIN users u ON r.user_id = u.id 
       WHERE r.user_id = $1 
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/requests/pending — return user's pending requests
router.get('/requests/pending', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name as asset_name, u.name as user_name 
       FROM requests r 
       JOIN assets a ON r.asset_id = a.id 
       JOIN users u ON r.user_id = u.id 
       WHERE r.user_id = $1 AND r.status = 'pending' 
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/requests/approved — return approved requests
router.get('/requests/approved', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name as asset_name, u.name as user_name 
       FROM requests r 
       JOIN assets a ON r.asset_id = a.id 
       JOIN users u ON r.user_id = u.id 
       WHERE r.user_id = $1 AND r.status = 'approved' 
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/requests/rejected — return rejected requests
router.get('/requests/rejected', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name as asset_name, u.name as user_name 
       FROM requests r 
       JOIN assets a ON r.asset_id = a.id 
       JOIN users u ON r.user_id = u.id 
       WHERE r.user_id = $1 AND r.status = 'rejected' 
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/requests — create a new request
router.post('/requests', isAuthenticated, async (req, res) => {
  try {
    const { asset_id, reason } = req.body;
    
    if (!asset_id) {
      return res.status(400).json({ message: 'Asset ID is required' });
    }

    // Check if asset exists and is available
    const assetResult = await pool.query('SELECT * FROM assets WHERE id = $1', [asset_id]);
    if (assetResult.rows.length === 0) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    // Check if user already has a pending request for this asset
    const existingRequest = await pool.query(
      'SELECT * FROM requests WHERE user_id = $1 AND asset_id = $2 AND status = $3',
      [req.user.id, asset_id, 'pending']
    );
    
    if (existingRequest.rows.length > 0) {
      return res.status(400).json({ message: 'You already have a pending request for this asset' });
    }

    // Create new request
    const newRequest = await pool.query(
      'INSERT INTO requests (user_id, asset_id, reason) VALUES ($1, $2, $3) RETURNING *',
      [req.user.id, asset_id, reason || null]
    );

    res.status(201).json({
      message: 'Request created successfully',
      request: newRequest.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/requests/:id/status — update request status (admin only)
router.put('/requests/:id/status', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Check if request exists
    const requestResult = await pool.query('SELECT * FROM requests WHERE id = $1', [id]);
    if (requestResult.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Update request status
    const updateQuery = status === 'rejected' 
      ? 'UPDATE requests SET status = $1, rejection_reason = $2 WHERE id = $3 RETURNING *'
      : 'UPDATE requests SET status = $1 WHERE id = $2 RETURNING *';
    
    const updateParams = status === 'rejected' 
      ? [status, rejection_reason, id]
      : [status, id];

    const updatedRequest = await pool.query(updateQuery, updateParams);

    res.json({
      message: 'Request status updated successfully',
      request: updatedRequest.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/requests/:id — cancel a pending request
router.delete('/requests/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if request exists and belongs to user
    const requestResult = await pool.query(
      'SELECT * FROM requests WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );
    
    if (requestResult.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const request = requestResult.rows[0];
    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled' });
    }

    // Delete the request
    await pool.query('DELETE FROM requests WHERE id = $1', [id]);

    res.json({ message: 'Request cancelled successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/assets — return all assets and their availability
router.get('/assets', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM assets ORDER BY name ASC'
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/dashboard/stats — get dashboard statistics
router.get('/dashboard/stats', isAuthenticated, async (req, res) => {
  try {
    // Get total requests
    const totalResult = await pool.query(
      'SELECT COUNT(*) as count FROM requests WHERE user_id = $1',
      [req.user.id]
    );

    // Get pending requests
    const pendingResult = await pool.query(
      'SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = $2',
      [req.user.id, 'pending']
    );

    // Get approved requests
    const approvedResult = await pool.query(
      'SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = $2',
      [req.user.id, 'approved']
    );

    // Get rejected requests
    const rejectedResult = await pool.query(
      'SELECT COUNT(*) as count FROM requests WHERE user_id = $1 AND status = $2',
      [req.user.id, 'rejected']
    );

    res.json({
      totalRequests: parseInt(totalResult.rows[0].count),
      pendingRequests: parseInt(pendingResult.rows[0].count),
      approvedRequests: parseInt(approvedResult.rows[0].count),
      rejectedRequests: parseInt(rejectedResult.rows[0].count)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/requests — get all requests (admin only)
router.get('/admin/requests', isAuthenticated, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.*, a.name as asset_name, u.name as user_name, u.email as user_email
       FROM requests r 
       JOIN assets a ON r.asset_id = a.id 
       JOIN users u ON r.user_id = u.id 
       ORDER BY r.created_at DESC`
    );
    
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

/**
 * Chat endpoint to proxy requests to OpenAI securely.
 */
router.post('/chat', isAuthenticated, async (req, res) => {
  try {
    const { messages } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: 'messages array is required' });
    }

    // Lightweight intent handling backed by your DB for common questions
    const lastUserMessage = [...messages]
      .reverse()
      .find(m => m.role === 'user')?.content?.toLowerCase() || '';
    const includesAny = (needles) => needles.some(n => lastUserMessage.includes(n));

    if (includesAny(['total assets', 'how many assets', 'count assets', 'number of assets'])) {
      const result = await pool.query('SELECT COUNT(*) AS count FROM assets');
      const count = parseInt(result.rows[0].count, 10);
      return res.json({ reply: `There are ${count} total assets in the system.` });
    }
    if (includesAny(['pending requests'])) {
      const r = await pool.query('SELECT COUNT(*) AS count FROM requests WHERE user_id = $1 AND status = $2', [req.user.id, 'pending']);
      return res.json({ reply: `You currently have ${parseInt(r.rows[0].count, 10)} pending request(s).` });
    }
    if (includesAny(['approved requests'])) {
      const r = await pool.query('SELECT COUNT(*) AS count FROM requests WHERE user_id = $1 AND status = $2', [req.user.id, 'approved']);
      return res.json({ reply: `You have ${parseInt(r.rows[0].count, 10)} approved request(s).` });
    }
    if (includesAny(['rejected requests'])) {
      const r = await pool.query('SELECT COUNT(*) AS count FROM requests WHERE user_id = $1 AND status = $2', [req.user.id, 'rejected']);
      return res.json({ reply: `You have ${parseInt(r.rows[0].count, 10)} rejected request(s).` });
    }
    if (includesAny(['total requests'])) {
      const r = await pool.query('SELECT COUNT(*) AS count FROM requests WHERE user_id = $1', [req.user.id]);
      return res.json({ reply: `You have submitted ${parseInt(r.rows[0].count, 10)} total request(s).` });
    }

    // Any asset currently unavailable?
    if (includesAny(['unavailable', 'not available', 'out of stock'])) {
      const cnt = await pool.query('SELECT COUNT(*) AS count FROM assets WHERE is_available = false');
      const list = await pool.query('SELECT name FROM assets WHERE is_available = false ORDER BY name LIMIT 5');
      const count = parseInt(cnt.rows[0].count, 10);
      if (count === 0) {
        return res.json({ reply: 'All assets are currently available.' });
      }
      const names = list.rows.map(r => r.name).join(', ');
      return res.json({ reply: `Yes, ${count} asset(s) are currently unavailable${names ? `, e.g., ${names}` : ''}.` });
    }

    // Device categories present or specific category like laptops/phones
    if (includesAny(['kinds of devices', 'types of devices', 'what kinds', 'what types', 'device types', 'device categories', 'laptop', 'laptops', 'phone', 'phones', 'tablet', 'tablets', 'monitor', 'monitors', 'mouse', 'mice', 'headphone', 'headphones', 'earbuds', 'airpods', 'camera', 'cameras', 'keyboard', 'printer', 'printers'])) {
      const { rows: assets } = await pool.query('SELECT id, name, is_available FROM assets');
      const CATEGORIES = {
        laptops: ['laptop', 'macbook', 'notebook', 'xps'],
        phones: ['phone', 'iphone', 'galaxy'],
        tablets: ['tablet', 'ipad'],
        monitors: ['monitor', 'display'],
        mice: ['mouse'],
        headphones: ['headphone', 'headset'],
        earbuds: ['airpods', 'earbud'],
        cameras: ['camera', 'canon'],
        keyboards: ['keyboard'],
        printers: ['printer']
      };

      const nameToLower = (n) => (n || '').toLowerCase();
      const categoryToAssets = Object.fromEntries(
        Object.entries(CATEGORIES).map(([cat, keys]) => [
          cat,
          assets.filter(a => keys.some(k => nameToLower(a.name).includes(k)))
        ])
      );

      // If user asked a specific category, answer that
      const requestedCategory = Object.entries(CATEGORIES).find(([, keys]) => keys.some(k => lastUserMessage.includes(k)))?.[0];
      if (requestedCategory) {
        const items = categoryToAssets[requestedCategory];
        if (!items || items.length === 0) {
          return res.json({ reply: `No ${requestedCategory} found in the inventory.` });
        }
        const available = items.filter(i => i.is_available);
        const unavailable = items.filter(i => !i.is_available);
        const sample = items.slice(0, 5).map(i => i.name).join(', ');
        return res.json({ reply: `${items.length} ${requestedCategory} found (${available.length} available, ${unavailable.length} unavailable). Examples: ${sample}.` });
      }

      // Otherwise summarize categories present
      const present = Object.entries(categoryToAssets)
        .filter(([, arr]) => arr.length > 0)
        .map(([cat, arr]) => `${cat} (${arr.length})`);
      if (present.length === 0) {
        return res.json({ reply: 'Could not determine device categories from asset names.' });
      }
      return res.json({ reply: `Categories present: ${present.join(', ')}.` });
    }

    // List my last 3 requests
    if (includesAny(['last 3 requests', 'last three requests', 'recent requests', 'latest 3 requests', 'recent 3 requests'])) {
      const { rows } = await pool.query(
        `SELECT r.created_at, r.status, a.name AS asset_name
         FROM requests r
         JOIN assets a ON r.asset_id = a.id
         WHERE r.user_id = $1
         ORDER BY r.created_at DESC
         LIMIT 3`,
        [req.user.id]
      );
      if (rows.length === 0) {
        return res.json({ reply: 'You have no requests yet.' });
      }
      const lines = rows.map(r => {
        const date = new Date(r.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        const status = String(r.status || '').charAt(0).toUpperCase() + String(r.status || '').slice(1);
        return `- ${date}: ${r.asset_name} — ${status}`;
      }).join('\n');
      return res.json({ reply: `Here are your last ${rows.length} request(s):\n${lines}` });
    }

    // Fallback to OpenAI if configured
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return res.status(200).json({ reply: 'I can answer basics like "show total assets" or your request counts. To enable full AI answers, set OPENAI_API_KEY on the server.' });
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4.1',
        messages,
        temperature: 0.2,
      },
      {
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const reply = response.data?.choices?.[0]?.message?.content || '';
    res.json({ reply });
  } catch (error) {
    console.error('Chat error:', error?.response?.data || error.message);
    res.status(500).json({ message: 'Failed to process chat request' });
  }
});

module.exports = router;