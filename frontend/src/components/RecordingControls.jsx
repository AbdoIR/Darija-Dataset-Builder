import React from "react";

function RecordingControls({
  recordingLabel,
  setRecordingLabel,
  isRecording,
  processing,
  onStartRecording,
  onStopRecording,
}) {
  return (
    <div className="recording-container">
      <input
        type="text"
        value={recordingLabel}
        onChange={(e) => setRecordingLabel(e.target.value)}
        placeholder="Enter label for this recording..."
        disabled={isRecording || processing}
        className="url-input input-base"
      />
      <div className="recording-controls">
        {!isRecording ? (
          <button
            onClick={onStartRecording}
            disabled={!recordingLabel.trim() || processing}
            className="record-btn btn-base btn-gradient-primary"
          >
            Start Recording
          </button>
        ) : (
          <button onClick={onStopRecording} className="stop-btn btn-base btn-gradient-primary">
            ⏹ Stop Recording
          </button>
        )}
      </div>
      {isRecording && <div className="recording-indicator">🔴 Recording...</div>}
    </div>
  );
}

export default RecordingControls;
