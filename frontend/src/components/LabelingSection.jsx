import React, { useRef } from "react";

function LabelingSection({
  clips,
  currentIndex,
  currentLabel,
  setCurrentLabel,
  labels,
  processing,
  onSaveLabel,
  onSkip,
  onPrevious,
  onFinish,
  onCancel,
}) {
  const audioRef = useRef(null);
  const currentClip = clips[currentIndex];
  const isLastClip = currentIndex === clips.length - 1;
  const labeledCount = Object.keys(labels).length;

  return (
    <div className="labeling-section glass-card animate-slide-in">
      <div className="progress">
        <h2>
          Clip {currentIndex + 1} of {clips.length}
        </h2>
        <p>Labeled: {labeledCount} clips</p>
      </div>

      <div className="audio-player">
        <audio
          ref={audioRef}
          src={currentClip.url}
          controls
          autoPlay
          key={currentClip.url}
          className="audio-element"
        />
      </div>

      <div className="label-input-section">
        <input
          type="text"
          value={currentLabel}
          onChange={(e) => setCurrentLabel(e.target.value)}
          placeholder="Enter label for this clip"
          onKeyPress={(e) => e.key === "Enter" && onSaveLabel()}
          className="label-input input-base"
          autoFocus
        />
        <div className="button-group">
          <button
            onClick={onSaveLabel}
            className="save-btn btn-base btn-gradient-primary"
            disabled={!currentLabel.trim()}
          >
            Save Label {!isLastClip && "& Next"}
          </button>
          <button onClick={onSkip} className="skip-btn btn-base btn-secondary">
            Skip
          </button>
          {currentIndex > 0 && (
            <button onClick={onPrevious} className="prev-btn btn-base btn-secondary">
              Previous
            </button>
          )}
        </div>
      </div>

      <div className="finish-section">
        <button
          onClick={onFinish}
          disabled={processing || labeledCount === 0}
          className="finish-btn btn-base btn-gradient-primary"
        >
          {processing ? "Submitting..." : `Finish & Submit (${labeledCount} labels)`}
        </button>
        <button onClick={onCancel} className="cancel-btn btn-base btn-secondary">
          Cancel & Start Over
        </button>
      </div>
    </div>
  );
}

export default LabelingSection;
