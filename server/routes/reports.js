const express = require('express');
const { getDB } = require('../database');
const { authenticateToken } = require('./auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req, res) => {
  const db = getDB();
  db.all('SELECT r.*, s.scan_type, e.name as exploit_name FROM reports r LEFT JOIN scans s ON r.scan_id = s.id LEFT JOIN exploits e ON r.exploit_id = e.id ORDER BY r.created_at DESC', (err, reports) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(reports);
  });
});

router.post('/', (req, res) => {
  const { title, content, scan_id, exploit_id, severity } = req.body;
  const db = getDB();
  
  db.run('INSERT INTO reports (title, content, scan_id, exploit_id, severity) VALUES (?, ?, ?, ?, ?)', 
    [title, content, scan_id, exploit_id, severity], 
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create report' });
      }
      res.status(201).json({ id: this.lastID, message: 'Report created' });
    }
  );
});

router.get('/:id', (req, res) => {
  const db = getDB();
  db.get('SELECT r.*, s.scan_type, e.name as exploit_name FROM reports r LEFT JOIN scans s ON r.scan_id = s.id LEFT JOIN exploits e ON r.exploit_id = e.id WHERE r.id = ?', 
    [req.params.id], 
    (err, report) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }
      res.json(report);
    }
  );
});

module.exports = router;
