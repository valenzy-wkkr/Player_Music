import "../styles/controls.css";

function Controls({ 
  isPlaying, 
  togglePlay, 
  handleNext, 
  handlePrev, 
  shuffle, 
  setShuffle, 
  repeatMode, 
  toggleRepeat,
  hasPlaylist = true,
  hasCurrent = true 
}) {
  return (
    <div className="controls-container">
      <button className="prev" onClick={handlePrev} disabled={!hasPlaylist}>
        ⏮
      </button>
      <button 
        className="play-pause" 
        onClick={togglePlay} 
        disabled={!hasCurrent}
      >
        {isPlaying ? "⏸" : "▶"}
      </button>
      <button className="next" onClick={handleNext} disabled={!hasPlaylist}>
        ⏭
      </button>
      <button 
        className={`shuffle ${shuffle ? 'active' : ''}`}
        onClick={() => setShuffle(!shuffle)}
      >
        🔀 {shuffle ? "On" : "Off"}
      </button>
      <button 
        className={`repeat ${repeatMode !== 'off' ? 'active' : ''}`}
        onClick={toggleRepeat}
      >
        🔁 {repeatMode}
      </button>
    </div>
  );
}

export default Controls;
