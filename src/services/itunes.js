// iTunes Search API: free, no login, CORS enabled, returns 30s previews.
// Used as the data source for visitors who are not logged in to Spotify,
// and to find previews for Spotify tracks (Spotify no longer returns them
// for new apps).
const BASE_URL = 'https://itunes.apple.com';
const COUNTRY = 'BR';

const artwork = (url, size = 600) =>
  url ? url.replace(/\d+x\d+bb/, `${size}x${size}bb`) : null;

async function request(path, params) {
  const query = new URLSearchParams({ country: COUNTRY, ...params });
  const response = await fetch(`${BASE_URL}/${path}?${query}`);
  if (!response.ok) throw new Error(`Erro ao buscar dados (${response.status})`);
  const data = await response.json();
  return data.results || [];
}

export const toTrack = (r) => ({
  id: String(r.trackId),
  name: r.trackName,
  artists: [{ id: String(r.artistId), name: r.artistName }],
  album: { id: String(r.collectionId), name: r.collectionName },
  image: artwork(r.artworkUrl100),
  durationMs: r.trackTimeMillis || 0,
  previewUrl: r.previewUrl || null,
  source: 'itunes',
  externalUrl: r.trackViewUrl,
});

const toAlbum = (r) => ({
  id: String(r.collectionId),
  name: r.collectionName,
  image: artwork(r.artworkUrl100),
  artistId: String(r.artistId),
  artistName: r.artistName,
  year: r.releaseDate ? r.releaseDate.slice(0, 4) : '',
  source: 'itunes',
});

// iTunes often lists the same album twice (explicit and clean versions).
const uniqueByName = (items) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export async function search(term) {
  const [songs, albums] = await Promise.all([
    request('search', { term, media: 'music', entity: 'song', limit: 30 }),
    request('search', { term, media: 'music', entity: 'album', limit: 12 }),
  ]);

  const tracks = songs.filter((r) => r.wrapperType === 'track').map(toTrack);

  // The artist search has no pictures, so artists come from the songs found,
  // using the cover of their first song as the image.
  const artists = new Map();
  songs.forEach((r) => {
    if (!artists.has(r.artistId)) {
      artists.set(r.artistId, {
        id: String(r.artistId),
        name: r.artistName,
        image: artwork(r.artworkUrl100),
        subtitle: 'Artista',
        source: 'itunes',
      });
    }
  });

  return {
    tracks,
    artists: [...artists.values()].slice(0, 10),
    albums: uniqueByName(albums.map(toAlbum)),
  };
}

async function findArtistId(name) {
  const results = await request('search', {
    term: name,
    media: 'music',
    entity: 'musicArtist',
    limit: 1,
  });
  if (!results.length) throw new Error('Artista não encontrado');
  return String(results[0].artistId);
}

// Accepts an iTunes artist id or an artist name.
export async function getArtist(idOrName) {
  const id = /^\d+$/.test(idOrName) ? idOrName : await findArtistId(idOrName);

  const [songs, albums] = await Promise.all([
    request('lookup', { id, entity: 'song', limit: 15 }),
    request('lookup', { id, entity: 'album', limit: 30 }),
  ]);

  const info = [...songs, ...albums].find((r) => r.wrapperType === 'artist');
  if (!info) throw new Error('Artista não encontrado');

  // The lookup also returns songs and compilations where the artist is only a
  // guest; the artist's own come first, and their cover is the picture.
  const own = (r) => String(r.artistId) === id;
  const allTracks = songs.filter((r) => r.wrapperType === 'track');
  const tracks = [...allTracks.filter(own), ...allTracks.filter((r) => !own(r))].map(toTrack);
  const allAlbums = albums.filter((r) => r.wrapperType === 'collection');
  const albumList = uniqueByName(
    [...allAlbums.filter(own), ...allAlbums.filter((r) => !own(r))].map(toAlbum)
  );
  const ownCover = [...allAlbums, ...allTracks].find(own);

  return {
    artist: {
      id,
      name: info.artistName,
      image: ownCover ? toAlbum(ownCover).image : albumList[0]?.image || null,
      subtitle: info.primaryGenreName || 'Artista',
      source: 'itunes',
    },
    tracks: tracks.slice(0, 10),
    albums: albumList,
  };
}

export async function getAlbum(id) {
  const results = await request('lookup', { id, entity: 'song' });
  const info = results.find((r) => r.wrapperType === 'collection');
  if (!info) throw new Error('Álbum não encontrado');
  return {
    ...toAlbum(info),
    tracks: results.filter((r) => r.wrapperType === 'track').map(toTrack),
  };
}

const normalize = (text) =>
  text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// "Song - Remastered 2011 (feat. X)" -> "Song"
const cleanTitle = (title) =>
  title.split(' - ')[0].replace(/\(.*?\)|\[.*?\]/g, '').trim() || title;

const previewCache = new Map();

export async function findPreview(track) {
  const artist = track.artists?.[0]?.name || '';
  const key = normalize(`${artist}|${track.name}`);
  if (previewCache.has(key)) return previewCache.get(key);

  const results = await request('search', {
    term: `${artist} ${cleanTitle(track.name)}`,
    media: 'music',
    entity: 'song',
    limit: 10,
  });
  const match =
    results.find(
      (r) => r.previewUrl && normalize(r.artistName).includes(normalize(artist))
    ) || results.find((r) => r.previewUrl);

  const url = match ? match.previewUrl : null;
  previewCache.set(key, url);
  return url;
}
