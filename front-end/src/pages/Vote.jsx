import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { voteService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#7c3aed', '#06b6d4', '#f472b6'];

export default function Vote() {
  const { voter, updateVoter } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected]     = useState(null);
  const [loading, setLoading]       = useState(true);
  const [voting, setVoting]         = useState(false);
  const [error, setError]           = useState('');
  const [result, setResult]         = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    voteService.getCandidates()
      .then(({ data }) => setCandidates(data))
      .catch(() => setError('Error al cargar candidatos'))
      .finally(() => setLoading(false));
  }, []);

  const handleVote = async () => {
    if (!selected) return;
    setVoting(true);
    setError('');
    try {
      const { data } = await voteService.castVote(selected);
      setResult(data);
      updateVoter({ hasVoted: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al emitir el voto');
    } finally {
      setVoting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-center">
        <span className="spinner spinner-lg" />
      </div>
    );
  }

  // Ya había votado antes de esta sesión
  if (voter?.hasVoted && !result) {
    return (
      <div className="vote-success">
        <div className="success-icon">✅</div>
        <h2 style={{ color: '#10b981' }}>Ya emitiste tu voto</h2>
        <p className="success-sub">Solo se permite un voto por persona.</p>
        <button
          className="btn btn-secondary"
          style={{ width: 'auto', marginTop: '1.5rem' }}
          onClick={() => navigate('/results')}
        >
          Ver resultados
        </button>
      </div>
    );
  }

  // Voto recién emitido
  if (result) {
    return (
      <div className="vote-success">
        <div className="success-icon">🎉</div>
        <h2 style={{ color: '#10b981' }}>¡Voto registrado exitosamente!</h2>
        <p className="success-sub">Tu voto fue registrado en la blockchain.</p>

        <div className="tx-info">
          <div className="tx-row">
            <span className="tx-label">Candidato</span>
            <span className="tx-value tx-highlight">{result.candidate}</span>
          </div>
          <div className="tx-row">
            <span className="tx-label">Partido</span>
            <span className="tx-value" style={{ color: '#94a3b8' }}>{result.party}</span>
          </div>
          <div className="tx-row">
            <span className="tx-label">Hash de transacción (bloque #{result.blockIndex})</span>
            <span className="tx-value">{result.txHash}</span>
          </div>
          <div className="tx-row">
            <span className="tx-label">Timestamp</span>
            <span className="tx-value" style={{ color: '#94a3b8' }}>
              {new Date(result.timestamp).toLocaleString('es-AR')}
            </span>
          </div>
        </div>

        <div className="btn-row">
          <button
            className="btn btn-secondary"
            style={{ width: 'auto' }}
            onClick={() => navigate('/results')}
          >
            📊 Ver resultados
          </button>
          <button
            className="btn btn-secondary"
            style={{ width: 'auto' }}
            onClick={() => navigate('/blockchain')}
          >
            ⛓️ Ver blockchain
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>🗳️ Emitir Voto</h1>
        <p>Seleccioná un candidato y confirmá tu voto. Solo podés votar una vez.</p>
      </div>

      {voter && (
        <div className="alert alert-info">
          Votando como: <strong>{voter.name}</strong> — DNI: {voter.dni}
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="candidates-grid">
        {candidates.map((c, i) => (
          <div
            key={c.id}
            className={`candidate-card ${selected === c.id ? 'selected' : ''}`}
            onClick={() => setSelected(c.id)}
          >
            {selected === c.id && <div className="check-badge">✓</div>}
            <div className="candidate-avatar" style={{ background: COLORS[i % COLORS.length] }}>
              {c.name.charAt(0)}
            </div>
            <div className="candidate-name">{c.name}</div>
            <div className="candidate-party">{c.party}</div>
          </div>
        ))}
      </div>

      <div className="vote-action">
        <button
          className="btn btn-primary"
          style={{ width: 'auto', minWidth: 220, padding: '0.75rem 2rem' }}
          onClick={handleVote}
          disabled={!selected || voting}
        >
          {voting ? <><span className="spinner" /> Procesando...</> : '✓ Confirmar voto'}
        </button>
      </div>
    </>
  );
}
