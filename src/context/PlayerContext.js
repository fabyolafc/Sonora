import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { findPreview } from '../services/itunes';
import { trackKey } from './LibraryContext';

const PlayerContext = createContext(null);
const VOLUME_KEY = 'player_volume';

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);
  if (!audioRef.current) audioRef.current = new Audio();

  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(() => {
    const saved = localStorage.getItem(VOLUME_KEY);
    return saved === null ? 0.8 : Number(saved) || 0;
  });
  const [message, setMessage] = useState(null);

  // Latest queue and position, for audio event handlers.
  const positionRef = useRef({ queue: [], index: -1 });
  // Ignores a slow preview lookup when another track was chosen meanwhile.
  const loadIdRef = useRef(0);

  const loadAt = useCallback(async (newQueue, newIndex, skipped = 0) => {
    const audio = audioRef.current;
    const track = newQueue[newIndex];
    if (!track) return;

    const loadId = ++loadIdRef.current;
    positionRef.current = { queue: newQueue, index: newIndex };
    setQueue(newQueue);
    setIndex(newIndex);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);
    if (skipped === 0) setMessage(null);
    audio.pause();

    let url = track.previewUrl;
    if (!url) {
      try {
        url = await findPreview(track);
      } catch {
        url = null;
      }
    }
    if (loadId !== loadIdRef.current) return;
    setIsLoading(false);

    if (!url) {
      setMessage(`Prévia indisponível para "${track.name}"`);
      setIsPlaying(false);
      // Skips ahead a few times so a queue does not stop at the first gap.
      if (newIndex + 1 < newQueue.length && skipped < 3) {
        loadAt(newQueue, newIndex + 1, skipped + 1);
      }
      return;
    }

    audio.src = url;
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== 'AbortError') {
        setMessage('Não foi possível tocar a prévia');
        setIsPlaying(false);
      }
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const onTime = () => setCurrentTime(audio.currentTime);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      const { queue: q, index: i } = positionRef.current;
      if (i + 1 < q.length) loadAt(q, i + 1);
      else setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, [loadAt]);

  useEffect(() => {
    audioRef.current.volume = volume;
    localStorage.setItem(VOLUME_KEY, String(volume));
  }, [volume]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => () => audioRef.current.pause(), []);

  const currentTrack = queue[index] || null;

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio.src) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }, []);

  const playTrack = useCallback(
    (track, list) => {
      if (currentTrack && trackKey(currentTrack) === trackKey(track)) {
        togglePlay();
        return;
      }
      const newQueue = list && list.length ? list : [track];
      const position = newQueue.findIndex((t) => trackKey(t) === trackKey(track));
      loadAt(newQueue, position < 0 ? 0 : position);
    },
    [currentTrack, loadAt, togglePlay]
  );

  const next = useCallback(() => {
    const { queue: q, index: i } = positionRef.current;
    if (i + 1 < q.length) loadAt(q, i + 1);
  }, [loadAt]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    const { queue: q, index: i } = positionRef.current;
    if (audio.currentTime > 3 || i <= 0) audio.currentTime = 0;
    else loadAt(q, i - 1);
  }, [loadAt]);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((value) => setVolumeState(Math.min(1, Math.max(0, value))), []);

  const value = useMemo(
    () => ({
      currentTrack,
      isPlaying,
      isLoading,
      currentTime,
      duration,
      volume,
      message,
      hasNext: index + 1 < queue.length,
      hasPrevious: index > 0,
      playTrack,
      togglePlay,
      next,
      previous,
      seek,
      setVolume,
    }),
    [currentTrack, isPlaying, isLoading, currentTime, duration, volume, message, index,
      queue.length, playTrack, togglePlay, next, previous, seek, setVolume]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export const usePlayer = () => useContext(PlayerContext);
