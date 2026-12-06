import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './PremiumBanner.css';

// Shown at the bottom to visitors who are not logged in and have nothing playing.
// Without a Spotify Client ID configured, it invites them to search instead.
const PremiumBanner = () => {
  const { configured, login } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="disclaimer-premium">
      <div className="disclaimer-premium__text">
        <p className="disclaimer-premium__title">Ouça prévias grátis</p>
        <p className="disclaimer-premium__subtitle">
          {configured
            ? 'Busque e ouça prévias de 30 segundos. Entre com sua conta para ver seus artistas e playlists.'
            : 'Busque qualquer artista ou música e ouça prévias de 30 segundos. Curta e monte suas playlists.'}
        </p>
      </div>
      {configured ? (
        <button type="button" onClick={login}>Entrar com Spotify</button>
      ) : (
        <button type="button" onClick={() => navigate('/search')}>Começar a buscar</button>
      )}
    </div>
  );
};

export default PremiumBanner;
