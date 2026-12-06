import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlay, faPause, faHeart, faPlus, faClock, faTrashCan, faVolumeHigh,
} from '@fortawesome/free-solid-svg-icons';
import { usePlayer } from '../../context/PlayerContext';
import { trackKey, useLibrary } from '../../context/LibraryContext';
import { formatDuration } from '../../utils/format';
import './TrackList.css';

const isPhone = () => window.matchMedia?.('(max-width: 768px)').matches;

export const LikeButton = ({ track }) => {
  const { isLiked, toggleLike } = useLibrary();
  const liked = isLiked(track);
  return (
    <button
      className={`icon-btn like-btn ${liked ? 'is-liked' : ''}`}
      onClick={() => toggleLike(track)}
      aria-label={liked ? 'Remover das curtidas' : 'Curtir'}
      aria-pressed={liked}
      title={liked ? 'Remover das curtidas' : 'Curtir'}
    >
      <FontAwesomeIcon icon={faHeart} />
    </button>
  );
};

const AddToPlaylist = ({ track }) => {
  const { playlists, addToPlaylist, createPlaylist } = useLibrary();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const add = (id) => {
    addToPlaylist(id, track);
    setOpen(false);
  };

  return (
    <div className="add-menu" ref={ref}>
      <button
        className="icon-btn"
        onClick={() => setOpen((value) => !value)}
        aria-label="Adicionar à playlist"
        aria-expanded={open}
        title="Adicionar à playlist"
      >
        <FontAwesomeIcon icon={faPlus} />
      </button>
      {open && (
        <div className="add-menu__dropdown" role="menu">
          <span className="add-menu__label">Adicionar à playlist</span>
          {playlists.map((playlist) => (
            <button key={playlist.id} role="menuitem" onClick={() => add(playlist.id)}>
              {playlist.name}
            </button>
          ))}
          <button role="menuitem" className="add-menu__new" onClick={() => add(createPlaylist())}>
            + Nova playlist
          </button>
        </div>
      )}
    </div>
  );
};

const TrackRow = ({ track, position, tracks, showAlbum, showImage, onRemove }) => {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const active = currentTrack && trackKey(currentTrack) === trackKey(track);
  const playing = active && isPlaying;

  return (
    <div
      className={`track-row ${active ? 'is-active' : ''} ${showAlbum ? '' : 'no-album'}`}
      onDoubleClick={() => playTrack(track, tracks)}
    >
      <div className="track-row__index">
        <span className="track-row__number">
          {playing ? <FontAwesomeIcon icon={faVolumeHigh} /> : position}
        </span>
        <button
          className="track-row__play"
          onClick={() => playTrack(track, tracks)}
          aria-label={playing ? `Pausar ${track.name}` : `Tocar ${track.name}`}
        >
          <FontAwesomeIcon icon={playing ? faPause : faPlay} />
        </button>
      </div>

      <div className="track-row__title" onClick={(event) => {
        // On phones the index column (with the play button) is hidden,
        // so a tap on the song plays it, except a tap on an artist link.
        if (isPhone() && !event.target.closest('a')) playTrack(track, tracks);
      }}>
        {showImage && track.image && <img src={track.image} alt="" loading="lazy" />}
        <div className="track-row__text">
          <span className="track-row__name">{track.name}</span>
          <span className="track-row__artists">
            {track.artists.map((artist, i) => (
              <span key={artist.id || artist.name}>
                {i > 0 && ', '}
                <Link to={`/artist/${track.source}/${artist.id}`}>{artist.name}</Link>
              </span>
            ))}
          </span>
        </div>
      </div>

      {showAlbum && (
        <Link className="track-row__album" to={`/album/${track.source}/${track.album.id}`}>
          {track.album.name}
        </Link>
      )}

      <div className="track-row__actions">
        <LikeButton track={track} />
        <AddToPlaylist track={track} />
        {onRemove && (
          <button className="icon-btn" onClick={() => onRemove(track)} aria-label="Remover da playlist" title="Remover da playlist">
            <FontAwesomeIcon icon={faTrashCan} />
          </button>
        )}
        <span className="track-row__duration">{formatDuration(track.durationMs)}</span>
      </div>
    </div>
  );
};

const TrackList = ({ tracks, showAlbum = true, showImage = true, onRemove }) => (
  <div className="track-list">
    <div className={`track-list__header ${showAlbum ? '' : 'no-album'}`}>
      <span>#</span>
      <span>Título</span>
      {showAlbum && <span>Álbum</span>}
      <span className="track-list__clock">
        <FontAwesomeIcon icon={faClock} aria-label="Duração" />
      </span>
    </div>
    {tracks.map((track, i) => (
      <TrackRow
        key={`${trackKey(track)}-${i}`}
        track={track}
        position={i + 1}
        tracks={tracks}
        showAlbum={showAlbum}
        showImage={showImage}
        onRemove={onRemove}
      />
    ))}
  </div>
);

export default TrackList;
