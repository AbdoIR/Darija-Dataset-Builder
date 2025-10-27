# Darija Dataset Labeling Tool

A modern full-stack application for creating labeled audio datasets with multiple input methods. The app supports YouTube videos, file uploads, and direct recording, providing a sleek web interface with real-time WebGL effects for labeling audio clips.

## Features

- **YouTube Processing** - Download and split videos automatically
- **File Upload** - Upload audio/video files for processing
- **Direct Recording** - Record audio directly in the browser
- **Modern UI** - Glassmorphism design with WebGL particle effects
- **History View** - Track all labeled content by dialect category
- **Progress Tracking** - See how many clips you've labeled
- **Smart Deduplication** - Automatically skip duplicate entries
- **Category Organization** - Organize by dialect (Urban, Northern, Saharan, Amazigh)

## Project Structure

```
darija-dataset/
├── backend/
│   ├── app.py                 # Flask API server
│   ├── requirements.txt       # Python dependencies
│   ├── dataset.csv           # Generated labeled dataset
│   ├── videos/               # Temp: Downloaded files (auto-deleted)
│   └── clips/                # Audio clips organized by ID
│       └── recordings/       # Direct recordings
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main application
│   │   ├── App.css           # Global styles with utility classes
│   │   ├── components/       # React components
│   │   │   ├── ViewToggle.jsx
│   │   │   ├── InputSection.jsx
│   │   │   ├── ModeSelector.jsx
│   │   │   ├── CategorySelector.jsx
│   │   │   ├── YouTubeInput.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── RecordingControls.jsx
│   │   │   ├── LabelingSection.jsx
│   │   │   ├── HistoryView.jsx
│   │   │   └── PixelBlast.jsx    # WebGL background effect
│   │   └── lib/
│   │       └── utils.js          # Utility functions
│   ├── tailwind.config.js    # Tailwind CSS configuration
│   ├── postcss.config.js     # PostCSS configuration
│   └── package.json          # Node dependencies
└── README.md
```

## Quick Start

### Option 1: Docker (Recommended)

**Steps:**

1. **Clone the repository:**

   ```bash
   git clone https://github.com/AbdoIR/Darija-Dataset-Builder.git
   cd Darija-Dataset-Builder
   ```

2. **Start the application:**

   ```bash
   docker-compose up --build
   ```

3. **Access the app:**

   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

4. **Stop the application:**
   ```bash
   docker-compose down
   ```

### Option 2: Manual Setup

## Setup Instructions

### Prerequisites

- **Python 3.8+ (3.11 recommended)**
- **Node.js 16+**
- **FFmpeg** (for audio processing)

### Backend Setup

1. **Navigate to backend folder:**

   ```powershell
   cd backend
   ```

2. **Install Python dependencies:**

   ```powershell
   pip install -r requirements.txt
   ```

3. **Install FFmpeg:**

   - Download from [gyan.dev](https://www.gyan.dev/ffmpeg/builds/)
   - Add `ffmpeg.exe` to your system PATH
   - Verify: `ffmpeg -version`

4. **Start the Flask server:**
   ```powershell
   python app.py
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend folder:**

   ```powershell
   cd frontend
   ```

2. **Install Node dependencies:**

   ```powershell
   npm install
   ```

3. **Start the React development server:**
   ```powershell
   npm start
   ```
   App opens at `http://localhost:3000`

## Usage Guide

### Input Methods

The app offers three ways to add audio data:

#### 1. YouTube URL

- Paste a YouTube video URL
- Select dialect category (Urban, Northern, Saharan, Amazigh)
- Click "Process Video"
- Audio is downloaded, split into 5-second clips, and ready for labeling

#### 2. File Upload

- Click "Choose Audio/Video File"
- Select an audio or video file from your computer
- File is processed and split into clips automatically

#### 3. Direct Recording

- Enter a label for your recording
- Click "Start Recording"
- Speak into your microphone (4s-8s recommended)
- Click "Stop Recording"
- Recording is saved instantly to the dataset

### Labeling Workflow

1. **Listen** to each clip using the audio player
2. **Type** a label in the text field
3. **Actions:**
   - **Save Label & Next** - Save and move forward
   - **Skip** - Skip this clip
   - **Previous** - Go back to edit previous labels
4. **Finish & Submit** - Save all labels to dataset

### History View

- Toggle to "History" tab to view all labeled content
- Organized by dialect category
- Shows video ID and clip count per video
- Persistent across sessions

## Tech Stack

### Backend

- **Flask** - Web framework
- **yt-dlp** - YouTube downloader
- **pydub** - Audio processing
- **FFmpeg** - Audio/video conversion

### Frontend

- **React 19** - UI framework
- **Tailwind CSS** - Utility-first styling
- **Three.js** - WebGL 3D graphics
- **postprocessing** - Post-processing effects

## Configuration

### Change Clip Duration

Modify the `chunk` parameter (in milliseconds):

```javascript
// In App.jsx (YouTube/Upload)
body: JSON.stringify({ url: youtubeUrl, chunk: 3000 }); // 3 seconds
```

### Change Backend URL

Update the API base URL:

```javascript
// In App.jsx
const API_BASE = process.env.API_BASE || "http://localhost:5000";
```

Or use environment variable:

```bash
# Create .env file in frontend/
API_BASE=http://your-server:5000
```

## Dataset Format

The generated `dataset.csv` contains three columns:

```csv
filename,label,category
VIDEO_ID/clip_0000.wav,label_text,urban
VIDEO_ID/clip_0001.wav,label_text,urban
recordings/recording_abc123.wav,label_text,northern
...
```

## Tips

- **Audio Quality**: Clips are automatically converted to mono 16kHz WAV format
- **Storage**: Original videos are auto-deleted after splitting to save space
- **Organization**: Clips are stored in subdirectories by video/upload ID
- **Persistence**: Dataset CSV is appended to, allowing multiple sessions
- **Duplicates**: The system automatically prevents duplicate filename entries

## Contributing

Contributions are welcome! Please ensure code follows the existing structure:

- Use utility CSS classes for consistent styling
- Keep components modular and focused
- Add comments for complex logic
- Test all input methods before submitting

## License

This project is open source and available for educational purposes.

---

**Built with ❤️ for Darija language preservation**
