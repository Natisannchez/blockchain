const express = require('express');
const router = express.Router();
const blockchain = require('../blockchain');
const { voters } = require('../db');
const authMiddleware = require('../middleware/auth');

const CANDIDATES = [
  { id: 1, name: 'Juan Pérez',     party: 'Partido A', color: '#7c3aed' },
  { id: 2, name: 'María García',   party: 'Partido B', color: '#06b6d4' },
  { id: 3, name: 'Carlos López',   party: 'Partido C', color: '#f472b6' },
];

// GET /api/votes/candidates
router.get('/candidates', (req, res) => {
  res.json(CANDIDATES);
});

// POST /api/votes/cast  (requiere autenticación)
router.post('/cast', authMiddleware, (req, res) => {
  const { candidateId } = req.body;

  const voter = voters.find(v => v.id === req.voter.id);
  if (!voter) {
    return res.status(404).json({ error: 'Votante no encontrado' });
  }
  if (voter.hasVoted) {
    return res.status(403).json({ error: 'Ya emitiste tu voto. Solo se permite un voto por persona.' });
  }

  const candidate = CANDIDATES.find(c => c.id === Number(candidateId));
  if (!candidate) {
    return res.status(400).json({ error: 'Candidato inválido' });
  }

  const block = blockchain.addBlock({
    type: 'vote',
    voterId: voter.id,
    candidate: candidate.name,
    candidateId: candidate.id,
    party: candidate.party,
    timestamp: new Date().toISOString(),
  });

  voter.hasVoted = true;

  res.json({
    message: 'Voto emitido exitosamente',
    txHash: block.hash,
    blockIndex: block.index,
    candidate: candidate.name,
    party: candidate.party,
    timestamp: block.timestamp,
  });
});

// GET /api/votes/results
router.get('/results', (req, res) => {
  const raw = blockchain.getVoteResults();
  const total = Object.values(raw).reduce((a, b) => a + b, 0);
  const results = CANDIDATES.map(c => ({
    candidate: c.name,
    party: c.party,
    color: c.color,
    votes: raw[c.name] || 0,
    percentage: total > 0 ? ((raw[c.name] || 0) / total * 100).toFixed(1) : '0.0',
  }));
  res.json({
    results,
    totalVotes: total,
    chainValid: blockchain.isChainValid(),
    chainLength: blockchain.chain.length,
  });
});

// GET /api/votes/blockchain  (transparencia pública)
router.get('/blockchain', (req, res) => {
  res.json({
    chain: blockchain.chain,
    isValid: blockchain.isChainValid(),
    length: blockchain.chain.length,
  });
});

module.exports = router;
