import React from "react";

function FileUpload({ loading, onUpload }) {
  return (
    <div className="upload-container">
      <input
        type="file"
        accept="audio/*,video/*"
        onChange={onUpload}
        disabled={loading}
        className="file-input"
        id="file-upload"
      />
      <label htmlFor="file-upload" className="file-label btn-base btn-gradient-primary">
        {loading ? "Processing..." : "Choose Audio/Video File"}
      </label>
      <p className="upload-hint">Supports MP3, WAV, MP4, and more</p>
    </div>
  );
}

export default FileUpload;
