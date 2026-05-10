const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MONGO_URI = 'mongodb+srv://mm9118191_db_user:7stN5FWo8AXCAKvL@cluster0.kguwltv.mongodb.net/studyrooms?appName=Cluster0';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected!'))
  .catch(err => console.error('❌ MongoDB error:', err));

const roomSchema = new mongoose.Schema({
  hostName: String, subject: String, description: String,
  mode: String, location: String, studyTime: Date,
  maxMembers: { type: Number, default: 10 },
  members: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
const Room = mongoose.model('Room', roomSchema);

app.get('/api/rooms', async (req, res) => {
  const rooms = await Room.find().sort({ createdAt: -1 });
  res.json(rooms);
});
app.post('/api/rooms', async (req, res) => {
  const room = new Room(req.body);
  await room.save();
  res.status(201).json(room);
});
app.post('/api/rooms/:id/join', async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (room && room.members < room.maxMembers) { room.members += 1; await room.save(); }
  res.json(room);
});
app.use((req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(3000, () => console.log('🚀 Server running at http://localhost:3000'));
