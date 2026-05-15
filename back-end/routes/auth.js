const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { voters } = require('../db');

const SECRET = process.env.JWT_SECRET || 'blockchain_voting_secret_2024';

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, dni, email, password } = req.body;

  if (!name || !dni || !email || !password) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  if (voters.find(v => v.dni === dni || v.email === email)) {
    return res.status(400).json({ error: 'El votante ya está registrado con ese DNI o email' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const voter = {
    id: voters.length + 1,
    name,
    dni,
    email,
    password: hashedPassword,
    hasVoted: false,
    registeredAt: new Date().toISOString(),
  };
  voters.push(voter);

  const token = jwt.sign({ id: voter.id, dni: voter.dni }, SECRET, { expiresIn: '2h' });
  res.status(201).json({
    message: 'Registrado exitosamente',
    token,
    voter: { id: voter.id, name, dni, email, hasVoted: false },
  });
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { dni, password } = req.body;

  if (!dni || !password) {
    return res.status(400).json({ error: 'DNI y contraseña son obligatorios' });
  }

  const voter = voters.find(v => v.dni === dni);
  if (!voter || !(await bcrypt.compare(password, voter.password))) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const token = jwt.sign({ id: voter.id, dni: voter.dni }, SECRET, { expiresIn: '2h' });
  res.json({
    message: 'Login exitoso',
    token,
    voter: { id: voter.id, name: voter.name, dni, email: voter.email, hasVoted: voter.hasVoted },
  });
});

module.exports = router;
