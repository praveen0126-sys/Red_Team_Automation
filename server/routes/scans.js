const express = require('express');
const { exec } = require('child_process');
const { getDB } = require('../database');
const { authenticateToken } = require('./auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', (req, res) => {
  const db = getDB();
  db.all('SELECT s.*, t.name as target_name, t.ip_address FROM scans s LEFT JOIN targets t ON s.target_id = t.id ORDER BY s.created_at DESC', (err, scans) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(scans);
  });
});

router.post('/', (req, res) => {
  const { target_id, scan_type } = req.body;
  const db = getDB();
  
  db.run('INSERT INTO scans (target_id, scan_type, status, started_at) VALUES (?, ?, ?, ?)', 
    [target_id, scan_type, 'running', new Date().toISOString()], 
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create scan' });
      }
      
      const scanId = this.lastID;
      executeScan(scanId, target_id, scan_type);
      
      res.status(201).json({ id: scanId, message: 'Scan started' });
    }
  );
});

router.get('/:id', (req, res) => {
  const db = getDB();
  db.get('SELECT s.*, t.name as target_name, t.ip_address FROM scans s LEFT JOIN targets t ON s.target_id = t.id WHERE s.id = ?', 
    [req.params.id], 
    (err, scan) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!scan) {
        return res.status(404).json({ error: 'Scan not found' });
      }
      res.json(scan);
    }
  );
});

function executeScan(scanId, targetId, scanType) {
  const db = getDB();
  
  db.get('SELECT * FROM targets WHERE id = ?', [targetId], (err, target) => {
    if (err || !target) {
      db.run('UPDATE scans SET status = "failed", completed_at = ? WHERE id = ?', [new Date().toISOString(), scanId]);
      return;
    }
    
    const targetAddress = target.ip_address || target.domain;
    let command = '';
    
    switch (scanType) {
      case 'nmap':
        command = `nmap -sS -sV -O ${targetAddress}`;
        break;
      case 'vulnerability':
        command = `nmap --script vuln ${targetAddress}`;
        break;
      case 'quick':
        command = `nmap -F ${targetAddress}`;
        break;
      default:
        command = `nmap -sS ${targetAddress}`;
    }
    
    exec(command, { timeout: 300000 }, (error, stdout, stderr) => {
      let status = 'completed';
      let results = stdout;
      
      if (error) {
        status = 'failed';
        results = `Error: ${stderr}`;
      }
      
      db.run('UPDATE scans SET status = ?, results = ?, completed_at = ? WHERE id = ?', 
        [status, results, new Date().toISOString(), scanId]
      );
    });
  });
}

module.exports = router;
