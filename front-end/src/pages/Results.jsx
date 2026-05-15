import { useState, useEffect } from 'react';
import { voteService } from '../services/api';

export default function Results() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchResults = () =>
    voteService.getResults()
      .then(r => setData(r.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="loading-center">
        <span className="spinner spinner-lg" />
      </div>
    );
  }

  const winner = data?.results?.reduce((a, b) => (b.votes > a.votes ? b : a), { votes: -1 });

  return (
    <>
      <div className="page-header">
        <h1>📊 Resultados</h1>
        <p>Resultados en tiempo real del sistema de votación. Se actualiza cada 10 segundos.</p>
      </div>

      {/* Estadísticas */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{data?.totalVotes ?? 0}</div>
          <div className="stat-label">Votos totales</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{data?.chainLength ?? 0}</div>
          <div className="stat-label">Bloques en la cadena</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ fontSize: '1.4rem' }}>
            {data?.chainValid
              ? <span style={{ color: '#10b981' }}>✓ Válida</span>
              : <span style={{ color: '#ef4444' }}>✗ Inválida</span>}
          </div>
          <div className="stat-label">Integridad blockchain</div>
        </div>
      </div>

      {/* Ganador parcial */}
      {data?.totalVotes > 0 && winner && (
        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          🏆 Candidato que va ganando: <strong>{winner.candidate}</strong> ({winner.party}) con {winner.votes} votos ({winner.percentage}%)
        </div>
      )}

      {/* Resultados por candidato */}
      <div className="results-grid">
        {data?.results.map((r, i) => {
          const COLORS = ['#7c3aed', '#06b6d4', '#f472b6'];
          return (
            <div key={r.candidate} className="result-item">
              <div className="result-header">
                <div>
                  <div className="result-candidate">{r.candidate}</div>
                  <div className="result-party">{r.party}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="result-votes">{r.votes} votos</div>
                  <div className="result-percentage">{r.percentage}%</div>
                </div>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${r.percentage}%`,
                    background: r.color || COLORS[i % COLORS.length],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {data?.totalVotes === 0 && (
        <div className="alert alert-info" style={{ textAlign: 'center' }}>
          Todavía no se han emitido votos.
        </div>
      )}
    </>
  );
}
