import React from "react";
import ModeSelector from "./ModeSelector";
import CategorySelector from "./CategorySelector";
import YouTubeInput from "./YouTubeInput";
import FileUpload from "./FileUpload";
import RecordingControls from "./RecordingControls";

function InputSection({
  inputMode,
  setInputMode,
  category,
  setCategory,
  categories,
  youtubeUrl,
  setYoutubeUrl,
  loading,
  onProcess,
  onUpload,
  recordingLabel,
  setRecordingLabel,
  isRecording,
  processing,
  onStartRecording,
  onStopRecording,
}) {
  return (
    <div key="input-section" className="input-section glass-card view-transition">
      <h2>Add Audio Data</h2>

      <ModeSelector inputMode={inputMode} setInputMode={setInputMode} />

      <CategorySelector category={category} setCategory={setCategory} categories={categories} />

      {inputMode === "youtube" && (
        <YouTubeInput
          youtubeUrl={youtubeUrl}
          setYoutubeUrl={setYoutubeUrl}
          loading={loading}
          onProcess={onProcess}
        />
      )}

      {inputMode === "upload" && <FileUpload loading={loading} onUpload={onUpload} />}

      {inputMode === "record" && (
        <RecordingControls
          recordingLabel={recordingLabel}
          setRecordingLabel={setRecordingLabel}
          isRecording={isRecording}
          processing={processing}
          onStartRecording={onStartRecording}
          onStopRecording={onStopRecording}
        />
      )}
    </div>
  );
}

export default InputSection;
