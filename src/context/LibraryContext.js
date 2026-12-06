import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Liked songs and playlists created in the app, saved in localStorage.
const LibraryContext = createContext(null);

const LIKED_KEY = 'library_liked';
const PLAYLISTS_KEY = 'library_playlists';

export const trackKey = (track) => `${track.source}:${track.id}`;

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function LibraryProvider({ children }) {
  const [liked, setLiked] = useState(() => load(LIKED_KEY, []));
  const [playlists, setPlaylists] = useState(() => load(PLAYLISTS_KEY, []));

  useEffect(() => localStorage.setItem(LIKED_KEY, JSON.stringify(liked)), [liked]);
  useEffect(
    () => localStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists)),
    [playlists]
  );

  const isLiked = useCallback(
    (track) => liked.some((t) => trackKey(t) === trackKey(track)),
    [liked]
  );

  const toggleLike = useCallback((track) => {
    setLiked((prev) =>
      prev.some((t) => trackKey(t) === trackKey(track))
        ? prev.filter((t) => trackKey(t) !== trackKey(track))
        : [track, ...prev]
    );
  }, []);

  const createPlaylist = useCallback(
    (name) => {
      const playlist = {
        id: Date.now().toString(36),
        name: name || `Minha playlist nº ${playlists.length + 1}`,
        tracks: [],
        createdAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [...prev, playlist]);
      return playlist.id;
    },
    [playlists.length]
  );

  const updatePlaylist = (id, change) =>
    setPlaylists((prev) => prev.map((p) => (p.id === id ? { ...p, ...change(p) } : p)));

  const renamePlaylist = useCallback((id, name) => updatePlaylist(id, () => ({ name })), []);

  const deletePlaylist = useCallback(
    (id) => setPlaylists((prev) => prev.filter((p) => p.id !== id)),
    []
  );

  const addToPlaylist = useCallback((id, track) => {
    updatePlaylist(id, (p) => ({
      tracks: p.tracks.some((t) => trackKey(t) === trackKey(track))
        ? p.tracks
        : [...p.tracks, track],
    }));
  }, []);

  const removeFromPlaylist = useCallback((id, track) => {
    updatePlaylist(id, (p) => ({
      tracks: p.tracks.filter((t) => trackKey(t) !== trackKey(track)),
    }));
  }, []);

  const value = useMemo(
    () => ({
      liked,
      playlists,
      isLiked,
      toggleLike,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addToPlaylist,
      removeFromPlaylist,
    }),
    [liked, playlists, isLiked, toggleLike, createPlaylist, renamePlaylist,
      deletePlaylist, addToPlaylist, removeFromPlaylist]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext);
