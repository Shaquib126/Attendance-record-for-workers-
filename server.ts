import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import jwt from 'jsonwebtoken';
import { connectDB } from './src/server/db';
import { User } from './src/server/models/User';
import { Attendance } from './src/server/models/Attendance';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key-change-in-production';

async function startServer() {
  await connectDB();

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Middleware to authenticate JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (token == null) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // API Routes
  
  // POST /api/auth/login
  app.post('/api/auth/login', async (req, res) => {
    const { workerId, password } = req.body;
    try {
      const user = await User.findOne({ workerId });
      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid workerId or password' });
      }
      const token = jwt.sign({ id: user._id, workerId: user.workerId, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
      res.json({ token, user: { id: user._id, name: user.name, workerId: user.workerId, role: user.role } });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // POST /api/auth/register
  app.post('/api/auth/register', async (req, res) => {
    const { name, workerId, password } = req.body;
    try {
      const existingUser = await User.findOne({ workerId });
      if (existingUser) {
        return res.status(400).json({ error: 'Worker ID already exists' });
      }
      const newUser = new User({ name, workerId, password, role: 'Worker' });
      await newUser.save();
      
      const token = jwt.sign({ id: newUser._id, workerId: newUser.workerId, role: newUser.role }, JWT_SECRET, { expiresIn: '12h' });
      res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, workerId: newUser.workerId, role: newUser.role } });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // POST /api/admin/add-worker
  app.post('/api/admin/add-worker', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Admin access required' });
    
    const { name, workerId, password, role } = req.body;
    try {
      const existingUser = await User.findOne({ workerId });
      if (existingUser) return res.status(400).json({ error: 'Worker ID already exists' });

      const newUser = new User({ name, workerId, password, role: role || 'Worker' });
      await newUser.save();
      res.status(201).json({ message: 'Worker created successfully', user: { name: newUser.name, workerId: newUser.workerId, role: newUser.role } });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // POST /api/attendance/punch-in
  app.post('/api/attendance/punch-in', authenticateToken, async (req: any, res: any) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const existingAttendance = await Attendance.findOne({ workerId: req.user.id, date: today });
      
      if (existingAttendance) {
        return res.status(400).json({ error: 'Already punched in for today' });
      }

      const attendance = new Attendance({
        workerId: req.user.id,
        date: today,
        timeIn: new Date(),
        status: 'Present'
      });
      await attendance.save();
      res.json({ message: 'Punched in successfully', attendance });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // PUT /api/attendance/punch-out
  app.put('/api/attendance/punch-out', authenticateToken, async (req: any, res: any) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendance = await Attendance.findOne({ workerId: req.user.id, date: today });
      
      if (!attendance) {
        return res.status(400).json({ error: 'No punch-in record found for today' });
      }
      if (attendance.timeOut) {
        return res.status(400).json({ error: 'Already punched out for today' });
      }

      attendance.timeOut = new Date();
      await attendance.save();
      res.json({ message: 'Punched out successfully', attendance });
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // GET /api/attendance/today
  app.get('/api/attendance/today', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Admin access required' });
    
    try {
      const today = new Date().toISOString().split('T')[0];
      const workers = await User.find({ role: 'Worker' });
      const attendances = await Attendance.find({ date: today });
      
      const records = workers.map(worker => {
        const record = attendances.find(a => a.workerId.toString() === worker._id.toString());
        if (record) {
          return {
            _id: record._id,
            workerId: { name: worker.name, workerId: worker.workerId },
            timeIn: record.timeIn,
            timeOut: record.timeOut,
            status: record.status
          };
        }
        return {
          _id: worker._id,
          workerId: { name: worker.name, workerId: worker.workerId },
          timeIn: null,
          timeOut: null,
          status: 'Absent'
        };
      });
      
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // GET /api/attendance/me
  app.get('/api/attendance/me', authenticateToken, async (req: any, res: any) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const attendance = await Attendance.findOne({ workerId: req.user.id, date: today });
      res.json(attendance || null);
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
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
