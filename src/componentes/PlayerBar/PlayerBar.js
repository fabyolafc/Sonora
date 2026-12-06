import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlay, faPause, faForwardStep, faBackwardStep, faVolumeHigh, faVolumeLow,
  faVolumeXmark, faSpinner,
} from '@fortawesome/free-solid-svg-icons';
import { usePlayer } from '../../context/PlayerContext';
import { useAuth } from '../../context/AuthContext';
import { LikeButton } from '../TrackList/TrackList';
import PremiumBanner from '../PremiumBanner/PremiumBanner';
import { formatDuration } from '../../utils/format';
import './PlayerBar.css';

const percent = (value, max) => (max ? `${(value / max) * 100}%` : '0%');

const PlayerBar = () => {
  const {
    currentTrack, isPlaying, isLoading, currentTime, duration, volume, message,
    hasNext, hasPrevious, togglePlay, next, previous, seek, setVolume,
  } = usePlayer();
  const { isLoggedIn } = useAuth();

  if (!currentTrack) return isLoggedIn ? null : <PremiumBanner />;

  const volumeIcon = volume === 0 ? faVolumeXmark : volume < 0.5 ? faVolumeLow : faVolumeHigh;
  const toggleMute = () => setVolume(volume === 0 ? 0.8 : 0);

  return (
    <div className="player">
      {message && <div className="player__toast" role="status">{message}</div>}

      <div className="player__track">
        {currentTrack.image && <img src={currentTrack.image} alt="" />}
        <div className="player__text">
          <Link className="player__name" to={`/album/${currentTrack.source}/${currentTrack.album.id}`}>
            {currentTrack.name}
          </Link>
          <Link
            className="player__artist"
            to={`/artist/${currentTrack.source}/${currentTrack.artists[0]?.id}`}
          >
            {currentTrack.artists.map((a) => a.name).join(', ')}
          </Link>
        </div>
        <LikeButton track={currentTrack} />
      </div>

      <div className="player__center">
        <div className="player__controls">
          <button
            className="icon-btn player__prev"
            onClick={previous}
            aria-label="Anterior"
            disabled={!hasPrevious && currentTime === 0}
          >
            <FontAwesomeIcon icon={faBackwardStep} />
          </button>
          <button
            className="player__play"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Tocar'}
            disabled={isLoading}
          >
            <FontAwesomeIcon
              icon={isLoading ? faSpinner : isPlaying ? faPause : faPlay}
              spin={isLoading}
            />
          </button>
          <button className="icon-btn" onClick={next} aria-label="Próxima" disabled={!hasNext}>
            <FontAwesomeIcon icon={faForwardStep} />
          </button>
        </div>

        <div className="player__progress">
          <span className="player__time">{formatDuration(currentTime * 1000)}</span>
          <input
            type="range"
            className="range"
            min="0"
            max={duration || 30}
            step="0.1"
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ '--progress': percent(currentTime, duration) }}
            aria-label="Progresso da música"
          />
          <span className="player__time">{formatDuration(duration * 1000)}</span>
        </div>
      </div>

      <div className="player__volume">
        <span className="player__preview-tag" title="Prévias de 30 segundos">Prévia</span>
        <button className="icon-btn" onClick={toggleMute} aria-label={volume === 0 ? 'Ativar som' : 'Silenciar'}>
          <FontAwesomeIcon icon={volumeIcon} />
        </button>
        <input
          type="range"
          className="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          style={{ '--progress': percent(volume, 1) }}
          aria-label="Volume"
        />
      </div>
    </div>
  );
};

export default PlayerBar;
