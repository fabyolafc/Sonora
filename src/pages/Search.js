import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import * as spotify from '../services/spotify';
import * as itunes from '../services/itunes';
import MediaCard, { CardGrid } from '../componentes/MediaCard/MediaCard';
import TrackList from '../componentes/TrackList/TrackList';
import GenreGrid from '../componentes/GenreGrid/GenreGrid';
import { ErrorMessage, Loading, Section } from '../componentes/Status/Status';

const Search = () => {
  const [params] = useSearchParams();
  const query = (params.get('q') || '').trim();
  const { isLoggedIn, status } = useAuth();

  const { data, loading, error } = useAsync(async () => {
    if (!query || status === 'loading') return null;
    if (isLoggedIn) {
      try {
        return await spotify.search(query);
      } catch (err) {
        // Falls back to iTunes if Spotify refuses (limits, expired session).
        console.warn('Spotify search failed, using iTunes', err);
      }
    }
    return itunes.search(query);
  }, [query, isLoggedIn, status]);

  if (!query) {
    return (
      <div className="page">
        <Section title="Navegar por todas as seções">
          <GenreGrid />
        </Section>
      </div>
    );
  }

  const empty = data && !data.tracks.length && !data.artists.length && !data.albums.length;

  return (
    <div className="page">
      {loading && <Loading text="Buscando..." />}
      {error && <ErrorMessage error={error} />}
      {empty && (
        <div className="status">
          <h2>Nenhum resultado para "{query}"</h2>
          <p>Confira a ortografia ou tente outras palavras.</p>
        </div>
      )}

      {!loading && data && !empty && (
        <>
          {data.tracks.length > 0 && (
            <Section title="Músicas">
              <TrackList tracks={data.tracks.slice(0, 10)} />
            </Section>
          )}

          {data.artists.length > 0 && (
            <Section title="Artistas">
              <CardGrid>
                {data.artists.map((artist) => (
                  <MediaCard
                    key={artist.id}
                    to={`/artist/${artist.source}/${artist.id}`}
                    state={{ image: artist.image }}
                    image={artist.image}
                    title={artist.name}
                    subtitle={artist.subtitle}
                    round
                  />
                ))}
              </CardGrid>
            </Section>
          )}

          {data.albums.length > 0 && (
            <Section title="Álbuns">
              <CardGrid>
                {data.albums.map((album) => (
                  <MediaCard
                    key={album.id}
                    to={`/album/${album.source}/${album.id}`}
                    image={album.image}
                    title={album.name}
                    subtitle={[album.year, album.artistName].filter(Boolean).join(' • ')}
                  />
                ))}
              </CardGrid>
            </Section>
          )}
        </>
      )}
    </div>
  );
};

export default Search;
