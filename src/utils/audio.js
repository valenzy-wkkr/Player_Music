// Utilidades para el reproductor de audio: persistencia y formato

// Claves de localStorage con namespace para evitar colisiones
export const LS_KEYS = {
  playlist: 'audioplayer.playlist',
  currentTrackId: 'audioplayer.currentTrackId',
  volume: 'audioplayer.volume',
};

// Valida que un string sea una URL http(s)
export function isValidHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

// Carga la playlist desde localStorage (solo pistas remotas serializables)
export function loadPlaylist() {
  try {
    const raw = localStorage.getItem(LS_KEYS.playlist);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (t) => t && typeof t.id !== 'undefined' && t.title && t.artist && t.url && isValidHttpUrl(String(t.url))
    );
  } catch (e) {
    console.error('Failed to load playlist from localStorage', e);
    return [];
  }
}

// Guarda la playlist en localStorage (excluye pistas locales con File)
export function savePlaylist(playlist) {
  try {
    const serializable = playlist
      .filter((t) => !t._localFile)
      .map(({ id, title, artist, url }) => ({ id, title, artist, url }));
    localStorage.setItem(LS_KEYS.playlist, JSON.stringify(serializable));
  } catch (e) {
    console.error('Failed to save playlist to localStorage', e);
  }
}

// Carga el último id de pista reproducida
export function loadLastTrackId() {
  try {
    const raw = localStorage.getItem(LS_KEYS.currentTrackId);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

// Persiste el id de la última pista
export function saveLastTrackId(id) {
  try {
    localStorage.setItem(LS_KEYS.currentTrackId, JSON.stringify(id));
  } catch (e) {
    // ignore
  }
}

// Carga el volumen (0..1), por defecto 1
export function loadVolume() {
  try {
    const raw = localStorage.getItem(LS_KEYS.volume);
    if (!raw) return 1;
    const v = Number(raw);
    if (Number.isFinite(v) && v >= 0 && v <= 1) return v;
    return 1;
  } catch (e) {
    return 1;
  }
}

// Persiste el volumen como string
export function saveVolume(v) {
  try {
    localStorage.setItem(LS_KEYS.volume, String(v));
  } catch (e) {
    // ignore
  }
}

// Formatea segundos a m:ss
export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
