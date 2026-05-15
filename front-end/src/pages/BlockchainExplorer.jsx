import { useState, useEffect } from 'react';
import { voteService } from '../services/api';

export default function BlockchainExplorer() {
  const [chain, setChain]     = useState([]);
  const [isValid, setIsValid] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    voteService.getBlockchain()
      .then(({ data }) => {
        setChain(data.chain);
        setIsValid(data.isValid);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-center">
        <span className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header-row">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>⛓️ Blockchain Explorer</h1>
          <p>Transparencia total del proceso de votación. Cada voto es un bloque inmutable.</p>
        </div>
        <span className={`badge ${isValid ? 'badge-success' : 'badge-error'}`}>
          {isValid ? '✓ Cadena válida' : '✗ Cadena inválida'}
        </span>
      </div>

      <div className="blockchain-chain">
        {chain.map((block, i) => (
          <div key={block.index}>
            <div className="block-card">
              <div className="block-header">
                <div className="block-index">#{block.index}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="block-field-label">Hash del bloque</div>
                  <div className="block-hash">{block.hash}</div>
                </div>
              </div>

              <div className="block-meta">
                <div>
                  <div className="block-field-label">Hash anterior</div>
                  <div className="block-prev-hash">
                    {block.previousHash.length > 40
                      ? block.previousHash.substring(0, 40) + '...'
                      : block.previousHash}
                  </div>
                </div>
                <div>
                  <div className="block-field-label">Nonce</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#94a3b8' }}>
                    {block.nonce}
                  </div>
                </div>
                <div>
                  <div className="block-field-label">Timestamp</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {new Date(block.timestamp).toLocaleString('es-AR')}
                  </div>
                </div>
              </div>

              <div>
                <div className="block-field-label" style={{ marginBottom: '0.3rem' }}>
                  Datos del bloque
                </div>
                <div className="block-data">
                  {JSON.stringify(block.data, null, 2)}
                </div>
              </div>
            </div>

            {i < chain.length - 1 && (
              <div className="chain-connector">↓</div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
