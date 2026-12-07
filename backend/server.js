const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

const DEFAULT_DATA = {
  user: {
    name: 'Bisma Younas',
    username: 'Bisma',
    email: 'bismayounas890@gmail.com',
    title: 'UI/UX Designer',
    country: 'Pakistan',
  },
  projects: [
    {
      id: '1',
      name: 'Website Redesign',
      client: 'Acme Corp',
      dueDate: 'Due 15 Oct 2026',
      budget: '$1,200',
      status: 'Active',
      progress: 60,
      tasksCompleted: 6,
      tasksTotal: 10,
      description: 'Complete landing page and responsive UI kit.',
    },
    {
      id: '2',
      name: 'Mobile App UI',
      client: 'BrightTech',
      dueDate: 'Due 30 Oct 2026',
      budget: '$2,500',
      status: 'Active',
      progress: 20,
      tasksCompleted: 2,
      tasksTotal: 10,
      description: 'iOS and Android mobile screens.',
    },
    {
      id: '3',
      name: 'Social Media Design',
      client: 'Freelance',
      dueDate: 'Due 10 Sep 2026',
      budget: '$500',
      status: 'Completed',
      progress: 100,
      tasksCompleted: 8,
      tasksTotal: 8,
      description: 'Instagram and LinkedIn campaign templates.',
    },
  ],
  tasks: [
    {
      id: 't1',
      title: 'Finalize Landing Page',
      project: 'Elite Drives',
      timeLabel: 'Today · 10:00 AM',
      badge: 'Done',
      priority: 'Low',
      done: true,
    },
    {
      id: 't2',
      title: 'Send Client Proposal',
      project: 'Brand Identity',
      timeLabel: 'Today · 2:00 PM',
      badge: 'High',
      priority: 'High',
      done: false,
    },
  ],
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
    return DEFAULT_DATA;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'ProFlow Backend Running' });
});

app.get('/api/bootstrap', (req, res) => {
  res.json(readDB());
});

app.post('/api/projects', (req, res) => {
  const db = readDB();
  const newProj = {
    id: Date.now().toString(),
    ...req.body,
  };
  db.projects.unshift(newProj);
  writeDB(db);
  res.status(201).json(newProj);
});

app.post('/api/tasks', (req, res) => {
  const db = readDB();
  const newTask = {
    id: Date.now().toString(),
    ...req.body,
  };
  db.tasks.unshift(newTask);
  writeDB(db);
  res.status(201).json(newTask);
});

app.patch('/api/tasks/:id/toggle', (req, res) => {
  const db = readDB();
  let updatedTask = null;
  db.tasks = db.tasks.map((t) => {
    if (t.id === req.params.id) {
      const nextDone = !t.done;
      updatedTask = {
        ...t,
        done: nextDone,
        badge: nextDone ? 'Done' : t.priority,
      };
      return updatedTask;
    }
    return t;
  });
  writeDB(db);
  res.json(updatedTask);
});
app.put('/api/tasks/:id', (req, res) => {
  const db = readDB();
  let updatedTask = null;
  db.tasks = db.tasks.map((t) => {
    if (t.id === req.params.id) {
      const nextPriority = req.body.priority || t.priority;
      const nextDone = typeof req.body.done === 'boolean' ? req.body.done : t.done;
      updatedTask = {
        ...t,
        title: req.body.title !== undefined ? req.body.title : t.title,
        project: req.body.project !== undefined ? req.body.project : t.project,
        priority: nextPriority,
        done: nextDone,
        badge: nextDone ? 'Done' : nextPriority,
      };
      return updatedTask;
    }
    return t;
  });
  writeDB(db);
  res.json(updatedTask);
});

app.delete('/api/tasks/:id', (req, res) => {
  const db = readDB();
  db.tasks = db.tasks.filter((t) => t.id !== req.params.id);
  writeDB(db);
  res.json({ deleted: true, id: req.params.id });
});

app.put('/api/profile', (req, res) => {
  const db = readDB();
  db.user = { ...db.user, ...req.body };
  writeDB(db);
  res.json(db.user);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`ProFlow API running on http://localhost:${PORT}`);
})