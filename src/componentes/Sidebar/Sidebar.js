import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHome, faSearch, faGlobe, faBookOpen, faPlus, faHeart, faMusic,
} from '@fortawesome/free-solid-svg-icons';
import logoSpotify from '../../assets/icons/logo-spotify.png';
import { useLibrary } from '../../context/LibraryContext';
import { pluralize } from '../../utils/format';
import './Sidebar.css';

const Sidebar = () => {
  const { liked, playlists, createPlaylist } = useLibrary();
  const navigate = useNavigate();

  const handleCreate = () => navigate(`/playlist/${createPlaylist()}`);

  return (
    <aside className="sidebar">
      <nav className="sidebar__navigation">
        <Link to="/" className="logo">
          <img src={logoSpotify} alt="Início" />
        </Link>
        <ul>
          <li>
            <NavLink to="/" end>
              <FontAwesomeIcon icon={faHome} />
              <span>Início</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/search">
              <FontAwesomeIcon icon={faSearch} />
              <span>Buscar</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="library">
        <div className="library__content">
          <NavLink to="/library" className="library__button">
            <FontAwesomeIcon icon={faBookOpen} />
            <span>Sua biblioteca</span>
          </NavLink>
          <button className="icon-btn" onClick={handleCreate} aria-label="Criar playlist" title="Criar playlist">
            <FontAwesomeIcon icon={faPlus} />
          </button>
        </div>

        <div className="library__list">
          <NavLink to="/liked" className="library-item">
            <span className="library-item__cover library-item__cover--liked">
              <FontAwesomeIcon icon={faHeart} />
            </span>
            <span className="library-item__text">
              <span className="library-item__title">Músicas curtidas</span>
              <span className="library-item__subtitle">
                Playlist • {pluralize(liked.length, 'música', 'músicas')}
              </span>
            </span>
          </NavLink>

          {playlists.map((playlist) => (
            <NavLink key={playlist.id} to={`/playlist/${playlist.id}`} className="library-item">
              <span className="library-item__cover">
                {playlist.tracks[0]?.image ? (
                  <img src={playlist.tracks[0].image} alt="" />
                ) : (
                  <FontAwesomeIcon icon={faMusic} />
                )}
              </span>
              <span className="library-item__text">
                <span className="library-item__title">{playlist.name}</span>
                <span className="library-item__subtitle">
                  Playlist • {pluralize(playlist.tracks.length, 'música', 'músicas')}
                </span>
              </span>
            </NavLink>
          ))}

          {playlists.length === 0 && (
            <section className="section-playlist">
              <span className="title">Crie sua primeira playlist</span>
              <span className="subtitle">É fácil, vamos te ajudar.</span>
              <button className="section-playlist__button" onClick={handleCreate}>
                Criar playlist
              </button>
            </section>
          )}
        </div>

        <div className="sidebar__footer">
          <button className="languages__button" type="button">
            <FontAwesomeIcon icon={faGlobe} />
            <span>Português do Brasil</span>
          </button>
          <p>
            <a href="https://github.com/fabyolafc" target="_blank" rel="noreferrer">
              &copy; Fabyola Campos
            </a>
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
