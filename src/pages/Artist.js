import { useLocation, useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause } from '@fortawesome/free-solid-svg-icons';
import useAsync from '../hooks/useAsync';
import * as spotify from '../services/spotify';
import * as itunes from '../services/itunes';
import { usePlayer } from '../context/PlayerContext';
import { trackKey } from '../context/LibraryContext';
import PageHero, { ActionBar } from '../componentes/PageHero/PageHero';
import TrackList from '../componentes/TrackList/TrackList';
import MediaCard, { CardGrid } from '../componentes/MediaCard/MediaCard';
import { ErrorMessage, Loading, Section } from '../componentes/Status/Status';

const Artist = () => {
  const { source, id } = useParams();
  const location = useLocation();
  const { playTrack, currentTrack, isPlaying } = usePlayer();

  const { data, loading, error } = useAsync(
    () => (source === 'spotify' ? spotify.getArtist(id) : itunes.getArtist(id)),
    [source, id]
  );

  if (loading) return <div className="page"><Loading /></div>;
  if (error) return <div className="page"><ErrorMessage error={error} /></div>;

  const { artist, tracks, albums } = data;
  const playingHere =
    isPlaying && currentTrack && tracks.some((t) => trackKey(t) === trackKey(currentTrack));

  return (
    <div className="page">
      <PageHero
        round
        type="Artista"
        title={artist.name}
        image={location.state?.image || artist.image}
        meta={artist.subtitle}
        color="#4a3b5c"
      />

      <ActionBar>
        <button
          className="play-button"
          onClick={() => (playingHere ? playTrack(currentTrack) : playTrack(tracks[0], tracks))}
          disabled={!tracks.length}
          aria-label={playingHere ? 'Pausar' : `Tocar ${artist.name}`}
        >
          <FontAwesomeIcon icon={playingHere ? faPause : faPlay} />
        </button>
      </ActionBar>

      {tracks.length > 0 && (
        <Section title="Populares">
          <TrackList tracks={tracks} />
        </Section>
      )}

      {albums.length > 0 && (
        <Section title="Discografia">
          <CardGrid>
            {albums.map((album) => (
              <MediaCard
                key={album.id}
                to={`/album/${album.source}/${album.id}`}
                image={album.image}
                title={album.name}
                subtitle={album.year}
              />
            ))}
          </CardGrid>
        </Section>
      )}
    </div>
  );
};

export default Artist;
