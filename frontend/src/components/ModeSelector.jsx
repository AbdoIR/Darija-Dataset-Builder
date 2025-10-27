import React from "react";

function ModeSelector({ inputMode, setInputMode }) {
  return (
    <div className="mode-selector">
      <button
        onClick={() => setInputMode("youtube")}
        className={`mode-btn ${inputMode === "youtube" ? "active" : ""}`}
      >
        YouTube URL
      </button>
      <button
        onClick={() => setInputMode("upload")}
        className={`mode-btn ${inputMode === "upload" ? "active" : ""}`}
      >
        Upload File
      </button>
      <button
        onClick={() => setInputMode("record")}
        className={`mode-btn ${inputMode === "record" ? "active" : ""}`}
      >
        Record Live
      </button>
    </div>
  );
}

export default ModeSelector;
