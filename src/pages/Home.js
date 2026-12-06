import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useAsync from '../hooks/useAsync';
import * as spotify from '../services/spotify';
import MediaCard, { CardGrid } from '../componentes/MediaCard/MediaCard';
import GenreGrid from '../componentes/GenreGrid/GenreGrid';
import { Section } from '../componentes/Status/Status';
import { greeting } from '../utils/format';
import featured from '../api-artists/artists.json';

// Re-reads the clock every minute so the greeting changes while the page is open.
function useGreeting() {
  const [text, setText] = useState(() => greeting());
  useEffect(() => {
    const timer = setInterval(() => setText(greeting()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  return text;
}

const Home = () => {
  const { user, isLoggedIn } = useAuth();
  const greetingText = useGreeting();

  // Errors are ignored here: these sections simply stay hidden.
  const topArtists = useAsync(
    () => (isLoggedIn ? spotify.getTopArtists() : Promise.resolve([])),
    [isLoggedIn]
  );
  const playlists = useAsync(
    () => (isLoggedIn ? spotify.getMyPlaylists() : Promise.resolve([])),
    [isLoggedIn]
  );

  return (
    <div className="page">
      <h1 className="greeting">
        {greetingText}
        {user ? `, ${user.name.split(' ')[0]}` : ''}
      </h1>

      {topArtists.data?.length > 0 && (
        <Section title="Seus artistas mais ouvidos">
          <CardGrid>
            {topArtists.data.map((artist) => (
              <MediaCard
                key={artist.id}
                to={`/artist/spotify/${artist.id}`}
                image={artist.image}
                title={artist.name}
                subtitle={artist.subtitle}
                round
              />
            ))}
          </CardGrid>
        </Section>
      )}

      {playlists.data?.length > 0 && (
        <Section title="Suas playlists no Spotify">
          <CardGrid>
            {playlists.data.map((playlist) => (
              <MediaCard
                key={playlist.id}
                href={playlist.externalUrl}
                image={playlist.image}
                title={playlist.name}
                subtitle={playlist.subtitle}
              />
            ))}
          </CardGrid>
        </Section>
      )}

      <Section title="Artistas populares">
        <CardGrid>
          {featured.artists.map((artist) => (
            <MediaCard
              key={artist.id}
              to={`/artist/itunes/${encodeURIComponent(artist.name)}`}
              state={{ image: artist.urlImg }}
              image={artist.urlImg}
              title={artist.name}
              subtitle={artist.genre}
              round
            />
          ))}
        </CardGrid>
      </Section>

      <Section title="Navegar por todas as seções">
        <GenreGrid />
      </Section>

      {/* On desktop the credit is in the sidebar, which phones do not show. */}
      <p className="mobile-credit">
        <a href="https://github.com/fabyolafc" target="_blank" rel="noreferrer">
          &copy; Fabyola Campos
        </a>
      </p>
    </div>
  );
};

export default Home;
