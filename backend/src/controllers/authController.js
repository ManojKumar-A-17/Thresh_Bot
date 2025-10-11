import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export async function signup(req, res) {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      balance: 0,
    });
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id.toString(), email: user.email },
      process.env.JWT_SECRET || 'defaultsecretkey',
      { expiresIn: '7d' }
    );
    
    return res.status(201).json({ 
      id: user._id.toString(), 
      firstName, 
      lastName, 
      email, 
      balance: user.balance,
      token // Include token in response
    });
  } catch (err) {
    return res.status(500).json({ message: 'Signup failed', error: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id.toString(), email: user.email },
      process.env.JWT_SECRET || 'defaultsecretkey',
      { expiresIn: '7d' }
    );
    
    return res.json({ 
      id: user._id.toString(), 
      firstName: user.firstName, 
      lastName: user.lastName, 
      email: user.email, 
      balance: user.balance,
      token // Include token in response
    });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed', error: err.message });
  }
}

// Get user balance by userId
export async function getBalance(req, res) {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ balance: user.balance });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to get balance', error: err.message });
  }
}

// Update user balance (add funds)
export async function updateBalance(req, res) {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    if (typeof amount !== 'number') return res.status(400).json({ message: 'Amount must be a number' });
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.balance += amount;
    await user.save();
    return res.json({ balance: user.balance });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update balance', error: err.message });
  }
}
