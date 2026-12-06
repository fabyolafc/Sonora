import { Link, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause } from '@fortawesome/free-solid-svg-icons';
import useAsync from '../hooks/useAsync';
import * as spotify from '../services/spotify';
import * as itunes from '../services/itunes';
import { usePlayer } from '../context/PlayerContext';
import { trackKey } from '../context/LibraryContext';
import PageHero, { ActionBar } from '../componentes/PageHero/PageHero';
import TrackList from '../componentes/TrackList/TrackList';
import { ErrorMessage, Loading } from '../componentes/Status/Status';
import { formatDuration, pluralize } from '../utils/format';

const Album = () => {
  const { source, id } = useParams();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const { data: album, loading, error } = useAsync(
    () => (source === 'spotify' ? spotify.getAlbum(id) : itunes.getAlbum(id)),
    [source, id]
  );

  if (loading) return <div className="page"><Loading /></div>;
  if (error) return <div className="page"><ErrorMessage error={error} /></div>;

  const { tracks } = album;
  const totalMs = tracks.reduce((sum, t) => sum + t.durationMs, 0);
  const playingHere =
    isPlaying && currentTrack && tracks.some((t) => trackKey(t) === trackKey(currentTrack));

  return (
    <div className="page">
      <PageHero
        type="Álbum"
        title={album.name}
        image={album.image}
        color="#3b4a5c"
        meta={
          <>
            {album.artistId ? (
              <Link to={`/artist/${album.source}/${album.artistId}`}>{album.artistName}</Link>
            ) : (
              album.artistName
            )}
            {album.year && ` • ${album.year}`}
            {` • ${pluralize(tracks.length, 'música', 'músicas')}, ${formatDuration(totalMs)}`}
          </>
        }
      />

      <ActionBar>
        <button
          className="play-button"
          onClick={() => (playingHere ? playTrack(currentTrack) : playTrack(tracks[0], tracks))}
          disabled={!tracks.length}
          aria-label={playingHere ? 'Pausar' : `Tocar ${album.name}`}
        >
          <FontAwesomeIcon icon={playingHere ? faPause : faPlay} />
        </button>
      </ActionBar>

      <TrackList tracks={tracks} showAlbum={false} showImage={false} />
    </div>
  );
};

export default Album;
