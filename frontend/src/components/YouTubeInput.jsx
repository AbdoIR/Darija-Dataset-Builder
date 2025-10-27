import React from "react";

function YouTubeInput({ youtubeUrl, setYoutubeUrl, loading, onProcess }) {
  return (
    <>
      <input
        type="text"
        value={youtubeUrl}
        onChange={(e) => setYoutubeUrl(e.target.value)}
        placeholder="https://www.youtube.com/watch?v=..."
        disabled={loading}
        className="url-input input-base"
      />
      <button onClick={onProcess} disabled={loading} className="process-btn btn-base btn-gradient-primary">
        {loading ? "Processing..." : "Process Video"}
      </button>
    </>
  );
}

export default YouTubeInput;
