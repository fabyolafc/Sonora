// Spotify Web API, used when the user is logged in.
// Apps in Development Mode can no longer use some endpoints (such as an
// artist's top tracks) and no longer get 30s previews, so this module works
// around them: top tracks come from a search, previews come from iTunes.
import { getAccessToken, logout } from './spotifyAuth';

const BASE_URL = 'https://api.spotify.com/v1';

async function api(path, params = {}) {
  const token = await getAccessToken();
  if (!token) throw new Error('Sessão do Spotify expirada');

  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${BASE_URL}${path}${query ? `?${query}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) {
    logout();
    throw new Error('Sessão do Spotify expirada');
  }
  if (!response.ok) throw new Error(`Erro no Spotify (${response.status})`);
  return response.json();
}

const firstImage = (images) => (images && images.length ? images[0].url : null);
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const toTrack = (t, album = t.album) => ({
  id: t.id,
  name: t.name,
  artists: t.artists.map((a) => ({ id: a.id, name: a.name })),
  album: { id: album.id, name: album.name },
  image: firstImage(album.images),
  durationMs: t.duration_ms,
  previewUrl: t.preview_url || null,
  source: 'spotify',
  externalUrl: t.external_urls?.spotify,
});

const toArtist = (a) => ({
  id: a.id,
  name: a.name,
  image: firstImage(a.images),
  subtitle: a.genres && a.genres.length ? capitalize(a.genres[0]) : 'Artista',
  source: 'spotify',
});

const toAlbum = (a) => ({
  id: a.id,
  name: a.name,
  image: firstImage(a.images),
  artistId: a.artists?.[0]?.id,
  artistName: a.artists?.map((artist) => artist.name).join(', '),
  year: a.release_date ? a.release_date.slice(0, 4) : '',
  source: 'spotify',
});

const items = (page) => (page?.items || []).filter(Boolean);

export async function search(q) {
  const data = await api('/search', { q, type: 'track,artist,album', limit: 10 });
  return {
    tracks: items(data.tracks).map((t) => toTrack(t)),
    artists: items(data.artists).map(toArtist),
    albums: items(data.albums).map(toAlbum),
  };
}

export async function getArtist(id) {
  const artist = await api(`/artists/${id}`);

  const [albums, found] = await Promise.all([
    api(`/artists/${id}/albums`, { include_groups: 'album,single', limit: 10 })
      .then((d) => items(d).map(toAlbum))
      .catch(() => []),
    api('/search', { q: `artist:"${artist.name}"`, type: 'track', limit: 10 })
      .then((d) => items(d.tracks).map((t) => toTrack(t)))
      .catch(() => []),
  ]);

  const byArtist = found.filter((t) => t.artists.some((a) => a.id === id));
  return {
    artist: toArtist(artist),
    tracks: byArtist.length ? byArtist : found,
    albums,
  };
}

export async function getAlbum(id) {
  const album = await api(`/albums/${id}`);
  return {
    ...toAlbum(album),
    tracks: items(album.tracks).map((t) => toTrack(t, album)),
  };
}

export async function getMe() {
  const me = await api('/me');
  return { id: me.id, name: me.display_name || me.id, image: firstImage(me.images) };
}

export async function getTopArtists() {
  const data = await api('/me/top/artists', { limit: 10 });
  return items(data).map(toArtist);
}

export async function getMyPlaylists() {
  const data = await api('/me/playlists', { limit: 20 });
  return items(data).map((p) => ({
    id: p.id,
    name: p.name,
    image: firstImage(p.images),
    subtitle: `De ${p.owner?.display_name || 'Spotify'}`,
    externalUrl: p.external_urls?.spotify,
  }));
}
