import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import Player from "./Components/Player";
import Playlist from "./Components/Playlist";
import AddTrack from "./Components/AddTrack";
import { loadPlaylist, savePlaylist, loadLastTrackId, saveLastTrackId, loadVolume, saveVolume } from "./utils/audio";
import "./styles/app.css";

// Utility function to validate HTTP URLs
const isValidHttpUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
};




function App() {
  // Enhanced state management
  const [playlist, setPlaylist] = useState(() => {
    const savedPlaylist = loadPlaylist();
    return savedPlaylist.length > 0 ? savedPlaylist : [];
  });
  const [currentTrackId, setCurrentTrackId] = useState(() => loadLastTrackId());
  const [volume, setVolume] = useState(() => loadVolume());
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");
  const [shuffle, setShuffle] = useState(false);
  const [error, setError] = useState('');

  // Refs
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);

  // Current track derived
  const currentTrackIndex = useMemo(() => {
    if (playlist.length === 0 || currentTrackId == null) return -1;
    return playlist.findIndex((t) => t.id === currentTrackId);
  }, [playlist, currentTrackId]);

  const currentTrack = currentTrackIndex >= 0 ? playlist[currentTrackIndex] : null;

  // Persist playlist when it changes (only remote tracks, not local files)
  useEffect(() => {
    savePlaylist(playlist);
  }, [playlist]);

  // Persist volume and apply it to audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
    }
    saveVolume(volume);
  }, [volume]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };
    const onEnded = () => {
      handleNext();
    };
    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const onError = () => {
      setError('Error al cargar/reproducir el audio.');
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('error', onError);
    };
  }, [playlist, currentTrackIndex]);

  // Load current track source and cleanup resources
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Cleanup previous object URL
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setCurrentTime(0);
    setDuration(0);
    setError('');

    if (!currentTrack) {
      audio.removeAttribute('src');
      setIsPlaying(false);
      return;
    }

    // Determine source URL (local file or remote URL)
    let src = '';
    if (currentTrack._localFile instanceof File) {
      try {
        src = URL.createObjectURL(currentTrack._localFile);
        objectUrlRef.current = src;
      } catch (e) {
        setError('No se pudo cargar el archivo local.');
        return;
      }
    } else if (currentTrack.url && isValidHttpUrl(String(currentTrack.url))) {
      src = currentTrack.url;
    } else {
      setError('URL no válida para la pista actual.');
      return;
    }

    audio.src = src;

    // Try autoplay if already playing
    const attemptPlay = async () => {
      try {
        if (isPlaying) {
          await audio.play();
        }
      } catch (e) {
        setIsPlaying(false);
      }
    };
    attemptPlay();

    saveLastTrackId(currentTrack.id);

    return () => {
      audio.pause();
    };
  }, [currentTrackId, isPlaying]);

  // Ensure currentTrackId is valid after initial load or playlist changes
  useEffect(() => {
    if (!playlist.length) {
      setCurrentTrackId(null);
      return;
    }
    if (currentTrackId == null || !playlist.some((t) => t.id === currentTrackId)) {
      const lastId = loadLastTrackId();
      if (lastId != null && playlist.some((t) => t.id === lastId)) {
        setCurrentTrackId(lastId);
      } else {
        setCurrentTrackId(playlist[0].id);
      }
    }
  }, [playlist, currentTrackId]);

  // Control functions
  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (e) {
      setError('No se pudo reproducir (posible bloqueo de autoplay).');
      setIsPlaying(false);
    }
  }, [currentTrack, isPlaying]);

  const handleNext = useCallback(() => {
    if (!playlist.length) return;
    if (currentTrackIndex < 0) {
      setCurrentTrackId(playlist[0].id);
      return;
    }
    
    if (repeatMode === "one") {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      return;
    }
    
    if (shuffle) {
      const randomIndex = Math.floor(Math.random() * playlist.length);
      setCurrentTrackId(playlist[randomIndex].id);
      return;
    }
    
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    if (nextIndex === 0 && repeatMode !== "all") {
      setIsPlaying(false);
      return;
    }
    setCurrentTrackId(playlist[nextIndex].id);
  }, [playlist, currentTrackIndex, repeatMode, shuffle]);

  const handlePrev = useCallback(() => {
    if (!playlist.length) return;
    if (currentTrackIndex < 0) {
      setCurrentTrackId(playlist[0].id);
      return;
    }
    const prevIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    setCurrentTrackId(playlist[prevIndex].id);
  }, [playlist, currentTrackIndex]);

  const changeVolume = useCallback((val) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = val;
    }
    setVolume(val);
    setIsMuted(val === 0);
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.muted = !isMuted;
    }
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleSeek = useCallback((val) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = val;
    }
    setCurrentTime(val);
  }, []);

  const toggleRepeat = useCallback(() => {
    if (repeatMode === "off") setRepeatMode("one");
    else if (repeatMode === "one") setRepeatMode("all");
    else setRepeatMode("off");
  }, [repeatMode]);

  const loadTrack = useCallback((id) => {
    if (id == null) return;
    if (!playlist.some((t) => t.id === id)) return;
    setCurrentTrackId(id);
  }, [playlist]);

  // Playlist management functions
  const removeTrack = useCallback((trackId) => {
    setPlaylist(prevPlaylist => {
      const newPlaylist = prevPlaylist.filter(track => track.id !== trackId);
      
      // If we're removing the current track, move to next or previous
      if (currentTrackId === trackId) {
        if (newPlaylist.length === 0) {
          setCurrentTrackId(null);
          setIsPlaying(false);
        } else {
          const currentIndex = prevPlaylist.findIndex(t => t.id === trackId);
          const nextIndex = currentIndex < newPlaylist.length ? currentIndex : newPlaylist.length - 1;
          setCurrentTrackId(newPlaylist[nextIndex].id);
        }
      }
      
      return newPlaylist;
    });
  }, [currentTrackId]);

  const clearAllTracks = useCallback(() => {
    setPlaylist([]);
    setCurrentTrackId(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const sortTracksByArtist = useCallback((order) => {
    if (order === 'none') return;
    
    setPlaylist(prevPlaylist => {
      const sorted = [...prevPlaylist].sort((a, b) => {
        const artistA = (a.artist || '').toLowerCase();
        const artistB = (b.artist || '').toLowerCase();
        
        if (order === 'asc') {
          return artistA.localeCompare(artistB);
        } else {
          return artistB.localeCompare(artistA);
        }
      });
      
      return sorted;
    });
  }, []);

  // Handle local file selection
  const onFilesSelected = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newTracks = files
      .filter((f) => f && f.type && f.type.startsWith('audio/'))
      .map((file, idx) => ({
        id: `${Date.now()}-${idx}-${file.name}`,
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: 'Local',
        _localFile: file,
      }));
    if (!newTracks.length) {
      setError('Ningún archivo de audio válido.');
      return;
    }
    setPlaylist((prevList) => [...prevList, ...newTracks]);
    if (currentTrackId == null && newTracks.length) {
      setCurrentTrackId(newTracks[0].id);
    }
    e.target.value = '';
  }, [currentTrackId]);


  // Cleanup on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
      }
    };
  }, []);

  // Convert to old format for backward compatibility
  const songs = playlist.map(track => ({
    title: track.title,
    src: track.url || (track._localFile ? URL.createObjectURL(track._localFile) : '')
  }));

  return (
    <div className="app-container">
      <h1>🎵 Reproductor React</h1>
      {error ? (
        <div role="alert" className="error-message">
          {error}
        </div>
      ) : null}

      <audio ref={audioRef} preload="metadata" />

      <Player 
        songs={songs} 
        currentIndex={currentTrackIndex} 
        setCurrentIndex={(index) => {
          if (playlist[index]) {
            setCurrentTrackId(playlist[index].id);
          }
        }}
        isPlaying={isPlaying}
        togglePlay={togglePlay}
        handleNext={handleNext}
        handlePrev={handlePrev}
        changeVolume={changeVolume}
        isMuted={isMuted}
        toggleMute={toggleMute}
        currentTime={currentTime}
        duration={duration}
        handleSeek={handleSeek}
        shuffle={shuffle}
        setShuffle={setShuffle}
        repeatMode={repeatMode}
        toggleRepeat={toggleRepeat}
        volume={volume}
      />

      <AddTrack onFilesSelected={onFilesSelected} />

      <Playlist 
        songs={songs} 
        setCurrentIndex={(index) => {
          if (playlist[index]) {
            setCurrentTrackId(playlist[index].id);
          }
        }}
        playlist={playlist}
        currentTrackId={currentTrackId}
        onSelectTrack={loadTrack}
        onRemoveTrack={removeTrack}
        onClearAll={clearAllTracks}
        onSortByArtist={sortTracksByArtist}
      />
    </div>
  );
}

export default App;
