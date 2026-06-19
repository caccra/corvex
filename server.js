'use strict';
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5080;
const DATA_FILE = path.join(__dirname, 'data', 'shipments.json');

// Change this via environment variable in production: ADMIN_TOKEN=yourtoken node server.js
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'corvex-admin-2026';

app.use(express.json());
app.use(express.static(path.join(__dirname)));

function load() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function requireAdmin(req, res, next) {
  if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

/* ─── Public ──────────────────────────────────────────────── */

// Submit a trade enquiry (contact form)
app.post('/api/contact', (req, res) => {
  try {
    const { name, company, email, phone, mineral, volume, message } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
    const enquiriesFile = path.join(__dirname, 'data', 'enquiries.json');
    let enquiries = [];
    try { enquiries = JSON.parse(fs.readFileSync(enquiriesFile, 'utf8')); } catch { enquiries = []; }
    enquiries.unshift({ id: Date.now(), receivedAt: new Date().toISOString(), name, company, email, phone, mineral, volume, message });
    fs.writeFileSync(enquiriesFile, JSON.stringify(enquiries, null, 2));
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Look up a shipment by tracking number
app.get('/api/track/:id', (req, res) => {
  try {
    const data = load();
    const shipment = data[req.params.id.toUpperCase()];
    if (!shipment) return res.status(404).json({ error: 'Shipment not found' });
    res.json(shipment);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

/* ─── Admin (requires x-admin-token header) ───────────────── */

// List all shipments
app.get('/api/shipments', requireAdmin, (_req, res) => {
  try {
    res.json(load());
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Add or replace a shipment (id must be in the body)
app.post('/api/shipments', requireAdmin, (req, res) => {
  const shipment = req.body;
  if (!shipment.id) return res.status(400).json({ error: '"id" field required' });
  try {
    const data = load();
    data[shipment.id.toUpperCase()] = shipment;
    save(data);
    res.status(201).json({ ok: true, id: shipment.id });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update individual fields on an existing shipment
app.patch('/api/shipments/:id', requireAdmin, (req, res) => {
  try {
    const data = load();
    const id = req.params.id.toUpperCase();
    if (!data[id]) return res.status(404).json({ error: 'Not found' });
    data[id] = { ...data[id], ...req.body };
    save(data);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a single step's state (e.g. mark step 3 active)
app.patch('/api/shipments/:id/steps/:index', requireAdmin, (req, res) => {
  try {
    const data = load();
    const id = req.params.id.toUpperCase();
    const idx = parseInt(req.params.index, 10);
    if (!data[id]) return res.status(404).json({ error: 'Not found' });
    if (!data[id].steps || !data[id].steps[idx]) return res.status(404).json({ error: 'Step not found' });
    data[id].steps[idx] = { ...data[id].steps[idx], ...req.body };
    save(data);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a shipment
app.delete('/api/shipments/:id', requireAdmin, (req, res) => {
  try {
    const data = load();
    const id = req.params.id.toUpperCase();
    if (!data[id]) return res.status(404).json({ error: 'Not found' });
    delete data[id];
    save(data);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── Clean URL page routes ─────────────────────────────────
const pageRoutes = {
  '/about':     'about.html',
  '/services':  'services.html',
  '/minerals':  'minerals.html',
  '/process':   'process.html',
  '/tracking':  'tracking.html',
  '/contact':   'contact.html',
  '/insurance':   'insurance.html',
  '/compliance':  'compliance.html',
  '/invest':      'invest.html',
  '/buy-gold':    'buy-gold.html',
  '/dashboard':   'dashboard.html',
};
Object.entries(pageRoutes).forEach(([route, file]) => {
  app.get(route, (_req, res) => res.sendFile(path.join(__dirname, file)));
});

app.use((_req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.listen(PORT, () => {
  console.log(`\nCorvex Logistics server → http://localhost:${PORT}`);
  console.log(`Admin token: ${ADMIN_TOKEN}`);
  console.log(`  Change with: ADMIN_TOKEN=yourtoken node server.js\n`);
});
