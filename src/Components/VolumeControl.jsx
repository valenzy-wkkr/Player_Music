import "../styles/volume.css";

function VolumeControl({ volume, changeVolume, isMuted, toggleMute, onChange }) {
  // Support both old and new API
  const handleVolumeChange = onChange || changeVolume;
  
  return (
    <div className="volume-container">
      <button 
        className={isMuted ? 'muted' : ''}
        onClick={toggleMute}
        title={isMuted ? 'Activar sonido' : 'Silenciar'}
      >
        {isMuted ? "🔇" : "🔊"}
      </button>
      <input 
        className="volume-slider"
        type="range" 
        min="0" 
        max="1" 
        step="0.01" 
        value={volume} 
        onChange={(e) => handleVolumeChange(Number(e.target.value))} 
        title={`Volumen: ${Math.round(volume * 100)}%`}
      />
      <span className="volume-label">{Math.round(volume * 100)}%</span>
    </div>
  );
}

export default VolumeControl;
