const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
  const start = process.hrtime();
  res.on('finish', () => {
    const diff = process.hrtime(start);
    const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${timeInMs}ms`);
  });
  next();
});

let items = [
  { id: 1, name: 'Server Setup', category: 'Backend', status: 'Completed' },
  { id: 2, name: 'Design UI', category: 'Frontend', status: 'In Progress' }
];
let nextId = 3;

app.get('/items', (req, res) => {
  res.json(items);
});

app.post('/items', (req, res) => {
  const { name, category, status } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const newItem = {
    id: nextId++,
    name,
    category: category || 'General',
    status: status || 'Pending'
  };
  items.push(newItem);
  res.status(201).json(newItem);
});

app.put('/items/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const item = items.find(i => i.id === id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const { name, category, status } = req.body;
  if (name) item.name = name;
  if (category) item.category = category;
  if (status) item.status = status;
  res.json(item);
});

app.delete('/items/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = items.findIndex(i => i.id === id);
  if (index === -1) return res.status(404).json({ error: 'Item not found' });
  items.splice(index, 1);
  res.status(204).send();
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
