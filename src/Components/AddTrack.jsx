// Agregar pistas: selector de archivos locales
import React, { useState } from 'react';
import '../styles/addtrack.css';

export default function AddTrack({ onFilesSelected }) {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateAudioFile = (file) => {
    const validTypes = [
      'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 
      'audio/aac', 'audio/flac', 'audio/m4a', 'audio/webm'
    ];
    
    const maxSize = 50 * 1024 * 1024; // 50MB limit
    
    if (!validTypes.includes(file.type)) {
      return `Formato no soportado: ${file.type || 'desconocido'}`;
    }
    
    if (file.size > maxSize) {
      return `Archivo muy grande: ${formatFileSize(file.size)} (máximo 50MB)`;
    }
    
    return null;
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    const errors = [];
    const validFiles = [];

    files.forEach((file, index) => {
      const error = validateAudioFile(file);
      if (error) {
        errors.push(`${file.name}: ${error}`);
      } else {
        validFiles.push({
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          formattedSize: formatFileSize(file.size)
        });
      }
    });

    setSelectedFiles(validFiles);
    setValidationErrors(errors);

    // Call the parent handler with valid files
    if (validFiles.length > 0) {
      const syntheticEvent = {
        target: {
          files: validFiles.map(f => f.file)
        }
      };
      onFilesSelected(syntheticEvent);
    }

    // Clear the input
    e.target.value = '';
  };

  const removeFile = (index) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
  };

  const clearAllFiles = () => {
    setSelectedFiles([]);
    setValidationErrors([]);
  };

  return (
    <div className="addtrack-container">
      <h3>➕ Agregar Música</h3>
      
      <div className="addtrack-section">
        <label className="file-upload-label">
          <div className="file-upload-content">
            <div className="file-upload-icon">📁</div>
            <div className="file-upload-text">
              <div className="file-upload-title">Seleccionar archivos locales</div>
              <div className="file-upload-subtitle">Arrastra archivos aquí o haz clic para seleccionar</div>
            </div>
          </div>
          <input 
            type="file" 
            accept="audio/*" 
            multiple 
            onChange={handleFileChange} 
            className="file-input"
          />
        </label>
        <small className="help-text">
          Formatos soportados: MP3, WAV, OGG, AAC, FLAC, M4A, WEBM (máximo 50MB por archivo)
        </small>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="validation-errors">
          <h4>❌ Errores de validación:</h4>
          <ul>
            {validationErrors.map((error, index) => (
              <li key={index} className="error-item">{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Selected Files Info */}
      {selectedFiles.length > 0 && (
        <div className="selected-files">
          <div className="selected-files-header">
            <h4>📋 Archivos seleccionados ({selectedFiles.length})</h4>
            <button 
              type="button" 
              onClick={clearAllFiles}
              className="clear-all-btn"
            >
              🗑️ Limpiar todo
            </button>
          </div>
          <div className="files-list">
            {selectedFiles.map((fileInfo, index) => (
              <div key={index} className="file-item">
                <div className="file-details">
                  <div className="file-name">{fileInfo.name}</div>
                  <div className="file-meta">
                    <span className="file-size">{fileInfo.formattedSize}</span>
                    <span className="file-type">{fileInfo.type}</span>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => removeFile(index)}
                  className="remove-file-btn"
                  title="Eliminar archivo"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
