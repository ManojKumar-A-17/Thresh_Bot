import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';

const app = express();
const PORT = 4000;
const JWT_SECRET = 'your_jwt_secret'; // Change in production

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/aura-stock-forge', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// User schema
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String,
  balance: { type: Number, default: 0 },
});
const User = mongoose.model('User', userSchema);

app.use(cors());
app.use(bodyParser.json());

const stocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 180 },
  { symbol: 'GOOG', name: 'Alphabet Inc.', price: 2700 },
];

// Helper: Authenticate JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// Signup
app.post('/signup', async (req, res) => {
  const { username, password } = req.body;
  try {
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ message: 'User exists' });
    }
    const user = new User({ username, password, balance: 0 });
    await user.save();
    res.json({ message: 'Signup successful' });
  } catch (err) {
    res.status(500).json({ message: 'Error signing up' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username, password });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in' });
  }
});

// Protected: Dashboard
app.get('/dashboard', authenticateToken, (req, res) => {
  res.json({ message: `Welcome, ${req.user.username}` });
});

// Protected: Stocks
app.get('/stocks', authenticateToken, (req, res) => {
  res.json(stocks);
});

// Protected: Buy
app.post('/buy', authenticateToken, async (req, res) => {
  const { symbol, quantity } = req.body;
  const stock = stocks.find(s => s.symbol === symbol);
  if (!stock) return res.status(404).json({ message: 'Stock not found' });
  const cost = stock.price * quantity;
  try {
    const user = await User.findOne({ username: req.user.username });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.balance < cost) {
      return res.status(400).json({ message: 'Insufficient funds' });
    }
    user.balance -= cost;
    await user.save();
    res.json({ message: `Bought ${quantity} shares of ${symbol}` });
  } catch (err) {
    res.status(500).json({ message: 'Error processing buy' });
  }
});

// Protected: Add Funds
app.post('/add-funds', authenticateToken, async (req, res) => {
  const { amount } = req.body;
  try {
    const user = await User.findOne({ username: req.user.username });
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.balance += amount;
    await user.save();
    res.json({ balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: 'Error adding funds' });
  }
});

// Protected: Profile
app.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.user.username });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ username: user.username, balance: user.balance });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
