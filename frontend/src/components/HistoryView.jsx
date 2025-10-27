import React from "react";

function HistoryView({ history, categories }) {
  return (
    <div key="history-section" className="history-section glass-card view-transition">
      <h2>Labeled Videos History</h2>
      {Object.keys(history).length === 0 ? (
        <p className="empty-history">No labeled videos yet. Start by processing a new video!</p>
      ) : (
        <div className="categories-container">
          {categories.map((cat) => (
            <div key={cat} className="category-group">
              <h3 className="category-title">
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                <span className="video-count">
                  ({history[cat]?.length || 0} video{history[cat]?.length !== 1 ? "s" : ""})
                </span>
              </h3>
              {history[cat] && history[cat].length > 0 ? (
                <div className="video-list">
                  {history[cat].map((video, idx) => (
                    <div key={idx} className="video-card">
                      <div className="video-info">
                        <span className="video-id">ID: {video.video_id}</span>
                        <span className="clip-count">{video.clip_count} clips labeled</span>
                      </div>
                      {video.video_url && (
                        <a
                          href={video.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="video-link"
                        >
                          View Video →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-category">No videos in this category yet.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HistoryView;
