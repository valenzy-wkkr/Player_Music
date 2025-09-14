import { useState } from "react";
import "../styles/playlist.css";

function Playlist({ songs, setCurrentIndex, currentIndex, playlist, currentTrackId, onSelectTrack, onRemoveTrack, onClearAll, onSortByArtist }) {
  const [sortOrder, setSortOrder] = useState('none'); // 'none', 'asc', 'desc'
  
  // Support both old and new API
  const tracks = playlist || songs;
  const currentId = currentTrackId !== undefined ? currentTrackId : currentIndex;
  const onSelect = onSelectTrack || ((id) => {
    if (typeof id === 'number') {
      setCurrentIndex(id);
    } else {
      // Find index by id
      const index = tracks.findIndex(track => track.id === id);
      if (index !== -1) setCurrentIndex(index);
    }
  });

  const handleRemoveTrack = (trackId, event) => {
    event.stopPropagation();
    if (onRemoveTrack) {
      onRemoveTrack(trackId);
    }
  };

  const handleClearAll = () => {
    if (onClearAll) {
      onClearAll();
    }
  };

  const handleSortByArtist = () => {
    const newOrder = sortOrder === 'none' ? 'asc' : sortOrder === 'asc' ? 'desc' : 'none';
    setSortOrder(newOrder);
    if (onSortByArtist) {
      onSortByArtist(newOrder);
    }
  };

  const getSortedTracks = () => {
    if (sortOrder === 'none') return tracks;
    
    return [...tracks].sort((a, b) => {
      const artistA = (a.artist || '').toLowerCase();
      const artistB = (b.artist || '').toLowerCase();
      
      if (sortOrder === 'asc') {
        return artistA.localeCompare(artistB);
      } else {
        return artistB.localeCompare(artistA);
      }
    });
  };

  const sortedTracks = getSortedTracks();

  if (!tracks.length) {
    return (
      <div className="playlist-container">
        <h3>📜 Playlist</h3>
        <div className="empty-state">
          No hay pistas. Agrega archivos o URLs para comenzar.
        </div>
      </div>
    );
  }

  return (
    <div className="playlist-container">
      <div className="playlist-header">
        <h3>📜 Playlist ({tracks.length})</h3>
        <div className="playlist-controls">
          <button 
            type="button"
            onClick={handleSortByArtist}
            className={`sort-btn ${sortOrder !== 'none' ? 'active' : ''}`}
            title={`Ordenar por artista ${sortOrder === 'asc' ? '(A-Z)' : sortOrder === 'desc' ? '(Z-A)' : ''}`}
          >
            {sortOrder === 'none' && '🔤 Ordenar'}
            {sortOrder === 'asc' && '🔤 A-Z'}
            {sortOrder === 'desc' && '🔤 Z-A'}
          </button>
          <button 
            type="button"
            onClick={handleClearAll}
            className="clear-all-btn"
            title="Limpiar toda la playlist"
          >
            🗑️ Limpiar todo
          </button>
        </div>
      </div>
      
      <ul>
        {sortedTracks.map((track, i) => {
          const originalIndex = tracks.findIndex(t => t.id === track.id);
          const isActive = currentId !== undefined ? 
            (typeof currentId === 'number' ? originalIndex === currentId : track.id === currentId) : 
            false;
          
          return (
            <li key={track.id || originalIndex} className={isActive ? 'active' : ''}>
              <button onClick={() => onSelect(track.id || originalIndex)} className="track-button">
                <div className="track-info">
                  <div className="track-title">{track.title || 'Sin título'}</div>
                  {track.artist && <div className="track-artist">{track.artist}</div>}
                  <div className="track-meta">
                    {track._localFile && <span className="track-type">Local</span>}
                    {track.url && <span className="track-type">URL</span>}
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={(e) => handleRemoveTrack(track.id, e)}
                  className="remove-track-btn"
                  title="Eliminar pista"
                >
                  ✕
                </button>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Playlist;
