import { useState, useEffect } from "react";
import Controls from "./Controls";
import ProgressBar from "./ProgressBar";
import VolumeControl from "./VolumeControl";
import "../styles/player.css";

function Player({ 
  songs, 
  currentIndex, 
  setCurrentIndex,
  isPlaying: externalIsPlaying,
  togglePlay: externalTogglePlay,
  handleNext: externalHandleNext,
  handlePrev: externalHandlePrev,
  changeVolume: externalChangeVolume,
  isMuted: externalIsMuted,
  toggleMute: externalToggleMute,
  currentTime: externalCurrentTime,
  duration: externalDuration,
  handleSeek: externalHandleSeek,
  shuffle: externalShuffle,
  setShuffle: externalSetShuffle,
  repeatMode: externalRepeatMode,
  toggleRepeat: externalToggleRepeat,
  volume: externalVolume
}) {
  const [isPlaying, setIsPlaying] = useState(externalIsPlaying || false);
  const [currentTime, setCurrentTime] = useState(externalCurrentTime || 0);
  const [duration, setDuration] = useState(externalDuration || 0);
  const [volume, setVolume] = useState(externalVolume || 1);
  const [isMuted, setIsMuted] = useState(externalIsMuted || false);
  const [repeatMode, setRepeatMode] = useState(externalRepeatMode || "off"); 
  const [shuffle, setShuffle] = useState(externalShuffle || false);

  // Sync with external state when provided
  useEffect(() => {
    if (externalIsPlaying !== undefined) setIsPlaying(externalIsPlaying);
  }, [externalIsPlaying]);

  useEffect(() => {
    if (externalCurrentTime !== undefined) setCurrentTime(externalCurrentTime);
  }, [externalCurrentTime]);

  useEffect(() => {
    if (externalDuration !== undefined) setDuration(externalDuration);
  }, [externalDuration]);

  useEffect(() => {
    if (externalVolume !== undefined) setVolume(externalVolume);
  }, [externalVolume]);

  useEffect(() => {
    if (externalIsMuted !== undefined) setIsMuted(externalIsMuted);
  }, [externalIsMuted]);

  useEffect(() => {
    if (externalShuffle !== undefined) setShuffle(externalShuffle);
  }, [externalShuffle]);

  useEffect(() => {
    if (externalRepeatMode !== undefined) setRepeatMode(externalRepeatMode);
  }, [externalRepeatMode]);


  const togglePlay = () => {
    if (externalTogglePlay) {
      externalTogglePlay();
      return;
    }
    // Fallback: this shouldn't be reached since externalTogglePlay should always be provided
    console.warn('No external toggle play function provided');
  };

  const handleNext = () => {
    if (externalHandleNext) {
      externalHandleNext();
      return;
    }
    if (!songs || songs.length === 0) return;
    
    if (repeatMode === "one") {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      return;
    }
    if (shuffle) {
      setCurrentIndex(Math.floor(Math.random() * songs.length));
      return;
    }
    if (currentIndex < songs.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (repeatMode === "all") {
      setCurrentIndex(0);
    }
  };

  const handlePrev = () => {
    if (externalHandlePrev) {
      externalHandlePrev();
      return;
    }
    if (!songs || songs.length === 0) return;
    
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
    else setCurrentIndex(songs.length - 1);
  };

  const changeVolume = (val) => {
    if (externalChangeVolume) {
      externalChangeVolume(val);
      return;
    }
    // Fallback: this shouldn't be reached since externalChangeVolume should always be provided
    console.warn('No external change volume function provided');
  };

  const toggleMute = () => {
    if (externalToggleMute) {
      externalToggleMute();
      return;
    }
    // Fallback: this shouldn't be reached since externalToggleMute should always be provided
    console.warn('No external toggle mute function provided');
  };

  const handleSeek = (val) => {
    if (externalHandleSeek) {
      externalHandleSeek(val);
      return;
    }
    // Fallback: this shouldn't be reached since externalHandleSeek should always be provided
    console.warn('No external handle seek function provided');
  };

  const toggleRepeat = () => {
    if (externalToggleRepeat) {
      externalToggleRepeat();
      return;
    }
    if (repeatMode === "off") setRepeatMode("one");
    else if (repeatMode === "one") setRepeatMode("all");
    else setRepeatMode("off");
  };

  // Safety check for current song
  const currentSong = songs && songs.length > 0 && currentIndex >= 0 && currentIndex < songs.length 
    ? songs[currentIndex] 
    : null;


  return (
    <div className="player-container">
      <h2>{currentSong ? currentSong.title : 'No track selected'}</h2>
      
      <ProgressBar currentTime={currentTime} duration={duration} onSeek={handleSeek} />

      <Controls 
        isPlaying={isPlaying} 
        togglePlay={togglePlay} 
        handleNext={handleNext} 
        handlePrev={handlePrev} 
        shuffle={shuffle}
        setShuffle={externalSetShuffle || setShuffle}
        repeatMode={repeatMode}
        toggleRepeat={toggleRepeat}
        hasPlaylist={songs && songs.length > 0}
        hasCurrent={currentSong !== null}
      />

      <VolumeControl 
        volume={volume} 
        changeVolume={changeVolume} 
        isMuted={isMuted} 
        toggleMute={toggleMute} 
      />
    </div>
  );
}

export default Player;
