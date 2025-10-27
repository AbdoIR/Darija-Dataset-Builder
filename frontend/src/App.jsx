import React, { useState, useRef } from "react";
import "./App.css";
import ViewToggle from "./components/ViewToggle";
import InputSection from "./components/InputSection";
import HistoryView from "./components/HistoryView";
import LabelingSection from "./components/LabelingSection";
import PixelBlast from "./components/PixelBlast";

const API_BASE = process.env.API_BASE || "http://localhost:5000";

function App() {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [clips, setClips] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [labels, setLabels] = useState({});
  const [currentLabel, setCurrentLabel] = useState("");
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("urban");
  const [videoId, setVideoId] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState({});
  const [inputMode, setInputMode] = useState("youtube");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingLabel, setRecordingLabel] = useState("");
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const categories = ["urban", "northern", "saharan", "amazigh"];

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_BASE}/history`);
      if (response.ok) {
        const data = await response.json();
        setHistory(data.categories || {});
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    }
  };

  const handleProcess = async () => {
    if (!youtubeUrl.trim()) {
      setMessage("Please enter a YouTube URL");
      return;
    }

    setLoading(true);
    setMessage("Processing video... This may take a while.");
    try {
      const response = await fetch(`${API_BASE}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: youtubeUrl, chunk: 5000 }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to process video");
      }

      const data = await response.json();
      setClips(data.clips);
      setCurrentIndex(0);
      setLabels({});
      setCurrentLabel("");
      if (data.clips.length > 0) {
        const firstClip = data.clips[0].filename;
        const id = firstClip.split("/")[0];
        setVideoId(id);
      }
      setMessage(`Loaded ${data.clips.length} clips. Start labeling!`);
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMessage("Processing uploaded file...");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("chunk", "5000");

    try {
      const response = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setClips(data.clips);
      setCurrentIndex(0);
      setLabels({});
      setCurrentLabel("");

      if (data.clips.length > 0) {
        const firstClip = data.clips[0].filename;
        const id = firstClip.split("/")[0];
        setVideoId(id);
      }
      setMessage(`Loaded ${data.clips.length} clips. Start labeling!`);
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        await saveRecording(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setMessage("Recording... Click stop when done.");
    } catch (error) {
      setMessage(`Error accessing microphone: ${error.message}`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const saveRecording = async (audioBlob) => {
    if (!recordingLabel.trim()) {
      setMessage("Please enter a label for the recording");
      return;
    }

    setProcessing(true);
    setMessage("Saving recording...");

    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.wav");
    formData.append("label", recordingLabel.trim());
    formData.append("category", category);

    try {
      const response = await fetch(`${API_BASE}/save-recording`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to save recording");
      }

      const data = await response.json();
      setMessage("Recording saved successfully!");
      setRecordingLabel("");
      await fetchHistory();
      setShowHistory(true);
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveLabel = () => {
    if (currentLabel.trim()) {
      const currentClip = clips[currentIndex];
      setLabels((prev) => ({
        ...prev,
        [currentClip.filename]: currentLabel.trim(),
      }));
      setMessage("Label saved!");
    }
    handleNext();
  };

  const handleSkip = () => {
    setMessage("Clip skipped");
    handleNext();
  };

  const handleNext = () => {
    setCurrentLabel("");
    if (currentIndex < clips.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setMessage('All clips reviewed! Click "Finish & Submit" to save.');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      const prevClip = clips[currentIndex - 1];
      setCurrentLabel(labels[prevClip.filename] || "");
    }
  };

  const handleFinish = async () => {
    const labelArray = Object.entries(labels).map(([filename, label]) => ({
      filename,
      label,
    }));

    if (labelArray.length === 0) {
      setMessage("No labels to submit");
      return;
    }

    setProcessing(true);
    setMessage("Submitting labels...");
    try {
      const response = await fetch(`${API_BASE}/labels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labels: labelArray,
          category: category,
          video_id: videoId,
          video_url: youtubeUrl,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit labels");
      }

      const data = await response.json();
      setMessage(`Success! Added: ${data.added}, Skipped (duplicates): ${data.skipped}`);

      await fetchHistory();

      setClips([]);
      setLabels({});
      setCurrentIndex(0);
      setYoutubeUrl("");
      setVideoId("");
      setShowHistory(true);
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const currentClip = clips[currentIndex];
  const hasClips = clips.length > 0;
  const isLastClip = currentIndex === clips.length - 1;
  const labeledCount = Object.keys(labels).length;

  const handleCancel = () => {
    setClips([]);
    setLabels({});
    setCurrentIndex(0);
    setMessage("");
  };

  return (
    <div className="App">
      <div style={{ width: "100%", height: "100%", position: "fixed", top: 0, left: 0, zIndex: 0 }}>
        <PixelBlast
          variant="circle"
          pixelSize={4}
          color="#4ECDC4"
          patternScale={8}
          patternDensity={2}
          edgeFade={0.25}
          speed={0.5}
        />
      </div>

      <header className="App-header">
        <h1>Darija Dataset Labeling Tool</h1>

        {!hasClips && (
          <ViewToggle
            showHistory={showHistory}
            setShowHistory={setShowHistory}
            onFetchHistory={fetchHistory}
            onClearMessage={() => setMessage("")}
          />
        )}

        {!hasClips && !showHistory ? (
          <InputSection
            inputMode={inputMode}
            setInputMode={setInputMode}
            category={category}
            setCategory={setCategory}
            categories={categories}
            youtubeUrl={youtubeUrl}
            setYoutubeUrl={setYoutubeUrl}
            loading={loading}
            onProcess={handleProcess}
            onUpload={handleUpload}
            recordingLabel={recordingLabel}
            setRecordingLabel={setRecordingLabel}
            isRecording={isRecording}
            processing={processing}
            onStartRecording={startRecording}
            onStopRecording={stopRecording}
          />
        ) : !hasClips && showHistory ? (
          <HistoryView history={history} categories={categories} />
        ) : hasClips ? (
          <LabelingSection
            clips={clips}
            currentIndex={currentIndex}
            currentLabel={currentLabel}
            setCurrentLabel={setCurrentLabel}
            labels={labels}
            processing={processing}
            onSaveLabel={handleSaveLabel}
            onSkip={handleSkip}
            onPrevious={handlePrevious}
            onFinish={handleFinish}
            onCancel={handleCancel}
          />
        ) : null}

        {message && (
          <div className={`message ${message.startsWith("Error") ? "error" : "success"}`}>{message}</div>
        )}
      </header>
    </div>
  );
}

export default App;
