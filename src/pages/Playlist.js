import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause, faHeart } from '@fortawesome/free-solid-svg-icons';
import { useLibrary, trackKey } from '../context/LibraryContext';
import { usePlayer } from '../context/PlayerContext';
import PageHero, { ActionBar } from '../componentes/PageHero/PageHero';
import TrackList from '../componentes/TrackList/TrackList';
import { pluralize } from '../utils/format';

const PlayButton = ({ tracks, label }) => {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const playingHere =
    isPlaying && currentTrack && tracks.some((t) => trackKey(t) === trackKey(currentTrack));
  return (
    <button
      className="play-button"
      onClick={() => (playingHere ? playTrack(currentTrack) : playTrack(tracks[0], tracks))}
      disabled={!tracks.length}
      aria-label={playingHere ? 'Pausar' : `Tocar ${label}`}
    >
      <FontAwesomeIcon icon={playingHere ? faPause : faPlay} />
    </button>
  );
};

const EmptyHint = ({ text }) => (
  <div className="status">
    <h2>{text}</h2>
    <p>
      Use o <strong>+</strong> ao lado das músicas para adicioná-las.{' '}
      <Link to="/search" className="link">Buscar músicas</Link>
    </p>
  </div>
);

export const LikedSongs = () => {
  const { liked, toggleLike } = useLibrary();
  return (
    <div className="page">
      <PageHero
        type="Playlist"
        title="Músicas curtidas"
        icon={faHeart}
        cover={{ background: 'linear-gradient(135deg, #450af5, #c4efd9)', color: '#fff' }}
        color="#5038a0"
        meta={pluralize(liked.length, 'música', 'músicas')}
      />
      <ActionBar>
        <PlayButton tracks={liked} label="músicas curtidas" />
      </ActionBar>
      {liked.length ? (
        <TrackList tracks={liked} onRemove={toggleLike} />
      ) : (
        <EmptyHint text="As músicas que você curtir aparecem aqui" />
      )}
    </div>
  );
};

const Playlist = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playlists, renamePlaylist, deletePlaylist, removeFromPlaylist } = useLibrary();
  const playlist = playlists.find((p) => p.id === id);

  if (!playlist) return <Navigate to="/library" replace />;

  const rename = () => {
    const name = window.prompt('Nome da playlist', playlist.name);
    if (name && name.trim()) renamePlaylist(playlist.id, name.trim());
  };

  const remove = () => {
    if (window.confirm(`Excluir a playlist "${playlist.name}"?`)) {
      navigate('/library', { replace: true });
      deletePlaylist(playlist.id);
    }
  };

  return (
    <div className="page">
      <PageHero
        type="Playlist"
        title={playlist.name}
        image={playlist.tracks[0]?.image}
        color="#2d5a4a"
        meta={pluralize(playlist.tracks.length, 'música', 'músicas')}
      />
      <ActionBar>
        <PlayButton tracks={playlist.tracks} label={playlist.name} />
        <button className="text-button" onClick={rename}>Renomear</button>
        <button className="text-button" onClick={remove}>Excluir</button>
      </ActionBar>
      {playlist.tracks.length ? (
        <TrackList
          tracks={playlist.tracks}
          onRemove={(track) => removeFromPlaylist(playlist.id, track)}
        />
      ) : (
        <EmptyHint text="Vamos encontrar algo para sua playlist" />
      )}
    </div>
  );
};

export default Playlist;
