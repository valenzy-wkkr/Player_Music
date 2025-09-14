import "../styles/progressbar.css";
import { formatTime } from "../utils/audio";

function ProgressBar({ currentTime, duration, onSeek }) {
  return (
    <div className="progress-container">
      <input 
        type="range" 
        min="0" 
        max={duration} 
        value={currentTime} 
        onChange={(e) => onSeek(Number(e.target.value))} 
        className="progress-bar"
      />
      <div className="time-info">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}

export default ProgressBar;
