import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { handleCallback } from '../services/spotifyAuth';
import { useAuth } from '../context/AuthContext';
import { ErrorMessage, Loading } from '../componentes/Status/Status';

// Spotify sends the user back here after login with ?code=... or ?error=...
const Callback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [error, setError] = useState(null);

  const code = params.get('code');
  const state = params.get('state');
  const denied = params.get('error');

  useEffect(() => {
    if (denied) {
      setError(new Error('O login com Spotify foi cancelado.'));
      return;
    }
    if (!code) {
      navigate('/', { replace: true });
      return;
    }
    handleCallback(code, state)
      .then(refresh)
      .then(() => navigate('/', { replace: true }))
      .catch(setError);
  }, [code, state, denied, navigate, refresh]);

  return (
    <div className="page">
      {error ? (
        <>
          <ErrorMessage error={error} />
          <p className="status"><Link to="/" className="link">Voltar ao início</Link></p>
        </>
      ) : (
        <Loading text="Entrando com Spotify..." />
      )}
    </div>
  );
};

export default Callback;
