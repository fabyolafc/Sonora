import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft, faChevronRight, faSearch, faXmark, faUser, faRightFromBracket,
} from '@fortawesome/free-solid-svg-icons';
import logoSpotify from '../../assets/icons/logo-spotify.png';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const { user, isLoggedIn, status, configured, login, logout } = useAuth();

  const onSearchPage = location.pathname === '/search';
  // Main tabs of the bottom navigation show the logo instead of a back button.
  const isHome = ['/', '/search', '/library'].includes(location.pathname);
  const urlQuery = onSearchPage ? params.get('q') || '' : '';
  const [term, setTerm] = useState(urlQuery);
  const typed = useRef(false);

  // Keeps the field in step with the URL (back/forward, category links).
  useEffect(() => {
    typed.current = false;
    setTerm(urlQuery);
  }, [urlQuery]);

  // Searches as the user types, after a short pause.
  useEffect(() => {
    if (!typed.current) return undefined;
    const timer = setTimeout(() => {
      const query = term.trim();
      navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search', {
        replace: onSearchPage,
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [term, navigate, onSearchPage]);

  const handleChange = (event) => {
    typed.current = true;
    setTerm(event.target.value);
  };

  const clear = () => {
    typed.current = true;
    setTerm('');
  };

  return (
    <header className={`header ${onSearchPage ? 'header--search' : ''}`}>
      <div className="header__navigation">
        <button className="arrow" onClick={() => navigate(-1)} aria-label="Voltar">
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <button className="arrow" onClick={() => navigate(1)} aria-label="Avançar">
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>

      {/* Phones only: back button on inner pages, otherwise the logo */}
      {isHome ? (
        <Link to="/" className="header__logo">
          <img src={logoSpotify} alt="Início" />
        </Link>
      ) : (
        <button className="arrow header__back" onClick={() => navigate(-1)} aria-label="Voltar">
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
      )}

      {!onSearchPage && (
        <Link to="/search" className="icon-btn header__search-link" aria-label="Buscar">
          <FontAwesomeIcon icon={faSearch} />
        </Link>
      )}

      <form className="header__search" role="search" onSubmit={(e) => e.preventDefault()}>
        <FontAwesomeIcon icon={faSearch} className="header__search-icon" />
        <input
          type="search"
          value={term}
          onChange={handleChange}
          onFocus={() => !onSearchPage && navigate('/search')}
          maxLength="800"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
          placeholder="O que você quer ouvir?"
          aria-label="Buscar"
        />
        {term && (
          <button type="button" className="header__clear" onClick={clear} aria-label="Limpar busca">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
      </form>

      <div className="header__login">
        {isLoggedIn ? (
          <>
            <span className="header__user" title={user.name}>
              {user.image ? <img src={user.image} alt="" /> : <FontAwesomeIcon icon={faUser} />}
              <span className="header__user-name">{user.name}</span>
            </span>
            <button className="icon-btn" onClick={logout} aria-label="Sair" title="Sair">
              <FontAwesomeIcon icon={faRightFromBracket} />
            </button>
          </>
        ) : (
          // The login only shows when a Spotify Client ID is configured.
          configured && (
            <button className="login" onClick={login} disabled={status === 'loading'}>
              Entrar
            </button>
          )
        )}
      </div>
    </header>
  );
};

export default Header;
