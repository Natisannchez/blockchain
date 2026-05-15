import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { voter, token, logout } = useAuth();
  const navigate                 = useNavigate();
  const [wallet, setWallet]      = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert('MetaMask no está instalado. Instalalo desde metamask.io para conectar tu billetera.');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      setWallet(accounts[0]);
    } catch {
      alert('Conexión a MetaMask cancelada.');
    }
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <div className="brand-icon">⛓️</div>
        <span>VotoChain</span>
      </Link>

      <ul className="navbar-links">
        <li><NavLink to="/vote">Votar</NavLink></li>
        <li><NavLink to="/results">Resultados</NavLink></li>
        <li><NavLink to="/blockchain">Blockchain</NavLink></li>
      </ul>

      <div className="navbar-right">
        <button
          className={`wallet-btn ${wallet ? 'connected' : ''}`}
          onClick={!wallet ? connectWallet : undefined}
          title={wallet || 'Conectar MetaMask'}
        >
          🦊 {wallet
            ? `${wallet.substring(0, 6)}...${wallet.slice(-4)}`
            : 'Conectar'}
        </button>

        {token && voter ? (
          <>
            <div className="user-info">
              <div className="user-name">{voter.name}</div>
              <div className="user-dni">DNI: {voter.dni}</div>
            </div>
            <button
              className="btn btn-danger"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', width: 'auto' }}
              onClick={handleLogout}
            >
              Salir
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="btn btn-secondary"
            style={{ width: 'auto', padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
          >
            Ingresar
          </Link>
        )}
      </div>
    </nav>
  );
}
