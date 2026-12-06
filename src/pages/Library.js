import { useNavigate } from 'react-router-dom';
import { faHeart } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import useAsync from '../hooks/useAsync';
import * as spotify from '../services/spotify';
import MediaCard, { CardGrid } from '../componentes/MediaCard/MediaCard';
import { Section } from '../componentes/Status/Status';
import { pluralize } from '../utils/format';

const LIKED_COVER = { background: 'linear-gradient(135deg, #450af5, #c4efd9)', color: '#fff' };

const Library = () => {
  const navigate = useNavigate();
  const { liked, playlists, createPlaylist } = useLibrary();
  const { isLoggedIn } = useAuth();
  const spotifyPlaylists = useAsync(
    () => (isLoggedIn ? spotify.getMyPlaylists() : Promise.resolve([])),
    [isLoggedIn]
  );

  return (
    <div className="page">
      <div className="page__title-row">
        <h1 className="greeting">Sua biblioteca</h1>
        <button className="text-button" onClick={() => navigate(`/playlist/${createPlaylist()}`)}>
          + Criar playlist
        </button>
      </div>

      <Section title="Playlists">
        <CardGrid>
          <MediaCard
            to="/liked"
            title="Músicas curtidas"
            subtitle={pluralize(liked.length, 'música', 'músicas')}
            icon={faHeart}
            coverStyle={LIKED_COVER}
          />
          {playlists.map((playlist) => (
            <MediaCard
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              title={playlist.name}
              subtitle={pluralize(playlist.tracks.length, 'música', 'músicas')}
              image={playlist.tracks[0]?.image}
            />
          ))}
        </CardGrid>
      </Section>

      {spotifyPlaylists.data?.length > 0 && (
        <Section title="No Spotify">
          <CardGrid>
            {spotifyPlaylists.data.map((playlist) => (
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
    </div>
  );
};

export default Library;
