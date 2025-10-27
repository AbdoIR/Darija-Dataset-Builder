import React from "react";

function ViewToggle({ showHistory, setShowHistory, onFetchHistory, onClearMessage }) {
  return (
    <div className="view-toggle">
      <div className={`toggle-slider ${showHistory ? "slide-right" : "slide-left"}`}></div>
      <button
        onClick={() => {
          setShowHistory(false);
          onFetchHistory();
          onClearMessage();
        }}
        className={!showHistory ? "active" : ""}
      >
        New Video
      </button>
      <button
        onClick={() => {
          setShowHistory(true);
          onFetchHistory();
          onClearMessage();
        }}
        className={showHistory ? "active" : ""}
      >
        History
      </button>
    </div>
  );
}

export default ViewToggle;
