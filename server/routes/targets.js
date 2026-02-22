const express = require('express');
const { getDB } = require('../database');
const { authenticateToken } = require('./auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req, res) => {
  const db = getDB();
  db.all('SELECT * FROM targets ORDER BY created_at DESC', (err, targets) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(targets);
  });
});

router.post('/', (req, res) => {
  const { name, ip_address, domain, description } = req.body;
  const db = getDB();
  
  db.run('INSERT INTO targets (name, ip_address, domain, description) VALUES (?, ?, ?, ?)', 
    [name, ip_address, domain, description], 
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create target' });
      }
      res.status(201).json({ id: this.lastID, message: 'Target created' });
    }
  );
});

router.get('/:id', (req, res) => {
  const db = getDB();
  db.get('SELECT * FROM targets WHERE id = ?', [req.params.id], (err, target) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!target) {
      return res.status(404).json({ error: 'Target not found' });
    }
    res.json(target);
  });
});

router.put('/:id', (req, res) => {
  const { name, ip_address, domain, description, status } = req.body;
  const db = getDB();
  
  db.run('UPDATE targets SET name = ?, ip_address = ?, domain = ?, description = ?, status = ? WHERE id = ?', 
    [name, ip_address, domain, description, status, req.params.id], 
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update target' });
      }
      res.json({ message: 'Target updated' });
    }
  );
});

router.delete('/:id', (req, res) => {
  const db = getDB();
  
  db.run('DELETE FROM targets WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete target' });
    }
    res.json({ message: 'Target deleted' });
  });
});

module.exports = router;
