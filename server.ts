import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import db from './src/db.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-2026';

  const authenticate = (req: any, res: any, next: any) => {
    if (req.path.startsWith('/api/auth/')) return next();
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  app.use('/api', authenticate);

  // --- Auth Routes ---
  app.post('/api/auth/register', (req, res) => {
    const { username, password, name, phone, email } = req.body;
    try {
      const hash = bcrypt.hashSync(password, 10);
      const stmt = db.prepare('INSERT INTO users (username, password, name, phone, email, role) VALUES (?, ?, ?, ?, ?, ?)');
      const info = stmt.run(username, hash, name || username, phone || null, email || null, 'user');
      const token = jwt.sign({ id: info.lastInsertRowid, username, role: 'user', name: name || username }, JWT_SECRET);
      res.json({ token, user: { id: info.lastInsertRowid, username, name: name || username, role: 'user' } });
    } catch (e: any) {
      res.status(400).json({ error: 'Username already exists' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
  });

  app.get('/api/auth/me', (req: any, res: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      const user = db.prepare('SELECT id, username, name, phone, email, role FROM users WHERE id = ?').get(decoded.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  });

  // --- API Routes ---

  // 1. Greenhouses
  app.get('/api/greenhouses', (req, res) => {
    const rows = db.prepare('SELECT * FROM greenhouses').all();
    res.json(rows);
  });
  app.post('/api/greenhouses', (req, res) => {
    const { name, area, location, description, status } = req.body;
    const stmt = db.prepare('INSERT INTO greenhouses (name, area, location, description, status) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, area, location, description, status);
    res.json({ id: info.lastInsertRowid, success: true });
  });
  app.put('/api/greenhouses/:id', (req, res) => {
    const { name, area, location, description, status } = req.body;
    const stmt = db.prepare('UPDATE greenhouses SET name=?, area=?, location=?, description=?, status=? WHERE id=?');
    stmt.run(name, area, location, description, status, req.params.id);
    res.json({ success: true });
  });
  app.delete('/api/greenhouses/:id', (req, res) => {
    db.prepare('DELETE FROM greenhouses WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // 2. Environment Data
  app.get('/api/environment', (req, res) => {
    const rows = db.prepare(`
      SELECT e.*, g.name as greenhouse_name 
      FROM environment_data e 
      JOIN greenhouses g ON e.greenhouse_id = g.id 
      ORDER BY e.create_time DESC LIMIT 100
    `).all();
    res.json(rows);
  });
  app.post('/api/environment', (req, res) => {
    const { greenhouse_id, temperature, humidity, soil_moisture } = req.body;
    const stmt = db.prepare('INSERT INTO environment_data (greenhouse_id, temperature, humidity, soil_moisture) VALUES (?, ?, ?, ?)');
    stmt.run(greenhouse_id, temperature, humidity, soil_moisture);
    res.json({ success: true });
  });

  // 3. Equipment
  app.get('/api/equipment', (req, res) => {
    const rows = db.prepare(`
      SELECT e.*, g.name as greenhouse_name 
      FROM equipment e 
      LEFT JOIN greenhouses g ON e.greenhouse_id = g.id
    `).all();
    res.json(rows);
  });
  app.post('/api/equipment', (req, res) => {
    const { name, type, greenhouse_id, location, status, description } = req.body;
    const stmt = db.prepare('INSERT INTO equipment (name, type, greenhouse_id, location, status, description) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(name, type, greenhouse_id, location, status, description);
    res.json({ success: true });
  });
  app.put('/api/equipment/:id', (req, res) => {
    const { name, type, greenhouse_id, location, status, description } = req.body;
    const stmt = db.prepare('UPDATE equipment SET name=?, type=?, greenhouse_id=?, location=?, status=?, description=? WHERE id=?');
    stmt.run(name, type, greenhouse_id, location, status, description, req.params.id);
    res.json({ success: true });
  });
  app.delete('/api/equipment/:id', (req, res) => {
    db.prepare('DELETE FROM equipment WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // 4. Crops
  app.get('/api/crops', (req, res) => {
    const rows = db.prepare(`
      SELECT c.*, g.name as greenhouse_name 
      FROM crops c 
      LEFT JOIN greenhouses g ON c.greenhouse_id = g.id
    `).all();
    res.json(rows);
  });
  app.post('/api/crops', (req, res) => {
    const { name, greenhouse_id, plant_date, expected_harvest_date, description, status } = req.body;
    const stmt = db.prepare('INSERT INTO crops (name, greenhouse_id, plant_date, expected_harvest_date, description, status) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(name, greenhouse_id, plant_date, expected_harvest_date, description, status);
    res.json({ success: true });
  });
  app.put('/api/crops/:id', (req, res) => {
    const { name, greenhouse_id, plant_date, expected_harvest_date, description, status } = req.body;
    const stmt = db.prepare('UPDATE crops SET name=?, greenhouse_id=?, plant_date=?, expected_harvest_date=?, description=?, status=? WHERE id=?');
    stmt.run(name, greenhouse_id, plant_date, expected_harvest_date, description, status, req.params.id);
    res.json({ success: true });
  });
  app.delete('/api/crops/:id', (req, res) => {
    db.prepare('DELETE FROM crops WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // 5. Users
  app.get('/api/users', (req, res) => {
    const rows = db.prepare('SELECT id, username, name, phone, email, role FROM users').all();
    res.json(rows);
  });
  app.post('/api/users', (req, res) => {
    const { username, password, name, phone, email, role } = req.body;
    try {
      const hash = bcrypt.hashSync(password, 10);
      const stmt = db.prepare('INSERT INTO users (username, password, name, phone, email, role) VALUES (?, ?, ?, ?, ?, ?)');
      stmt.run(username, hash, name, phone, email, role || 'user');
      res.json({ success: true });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });
  app.delete('/api/users/:id', (req, res) => {
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // 6. Forum
  app.get('/api/forum', (req, res) => {
    const rows = db.prepare(`
      SELECT f.*, u.name as author 
      FROM forum_posts f 
      JOIN users u ON f.user_id = u.id 
      ORDER BY f.create_time DESC
    `).all();
    res.json(rows);
  });
  app.post('/api/forum', (req, res) => {
    const { user_id, title, content } = req.body;
    const stmt = db.prepare('INSERT INTO forum_posts (user_id, title, content) VALUES (?, ?, ?)');
    stmt.run(user_id, title, content);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
