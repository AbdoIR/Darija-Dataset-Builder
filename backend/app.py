from pydub import AudioSegment
import yt_dlp
import os
from flask import Flask, request, jsonify, send_from_directory, abort
from flask_cors import CORS
import csv
import uuid
from werkzeug.utils import secure_filename

def download_audio(youtube_url, output_dir="videos"):
  os.makedirs(output_dir, exist_ok=True)
  ydl_opts = {
    'format': 'bestaudio/best',
    'outtmpl': os.path.join(output_dir, '%(id)s.%(ext)s'),
    'postprocessors': [{
      'key': 'FFmpegExtractAudio',
      'preferredcodec': 'wav',
      'preferredquality': '192',
    }],
  }
  with yt_dlp.YoutubeDL(ydl_opts) as ydl:
    info = ydl.extract_info(youtube_url, download=True)
  # return both the path to the extracted wav and the full info dict
  return os.path.join(output_dir, f"{info['id']}.wav"), info

def split_audio(audio_path, chunk_length_ms=5000, output_dir="clips"):
  os.makedirs(output_dir, exist_ok=True)
  audio = AudioSegment.from_wav(audio_path)
  clips = []
  for i, start in enumerate(range(0, len(audio), chunk_length_ms)):
    clip = audio[start:start+chunk_length_ms].set_channels(1).set_frame_rate(16000)
    clip_path = os.path.join(output_dir, f"clip_{i:04d}.wav")
    clip.export(clip_path, format="wav")
    clips.append(clip_path)
  return clips

def process_youtube(url, videos_dir="videos", clips_dir="clips", chunk_ms=5000):
  try:
    print(f"Downloading audio from: {url}")
    audio_path, info = download_audio(url, output_dir=videos_dir)
    print(f"Downloaded to: {audio_path}")
    print(f"Splitting into {chunk_ms} ms clips into folder: {clips_dir}")
    # place clips into a subdirectory named after the video id to avoid collisions
    base_id = info.get('id') if isinstance(info, dict) else None
    if base_id:
      target_clips_dir = os.path.join(clips_dir, base_id)
    else:
      target_clips_dir = clips_dir
    clips = split_audio(audio_path, chunk_length_ms=chunk_ms, output_dir=target_clips_dir)
    print(f"Created {len(clips)} clips. First clip: {clips[0] if clips else 'none'}")

    # cleanup: remove the extracted wav and any other files with the same id in videos_dir
    try:
      base_id = info.get('id') if isinstance(info, dict) else None
      if base_id:
        # remove files that start with the id (e.g. id.wav, id.webm, id.m4a)
        for fname in os.listdir(videos_dir):
          if fname.startswith(base_id + '.'):
            fpath = os.path.join(videos_dir, fname)
            try:
              os.remove(fpath)
              print(f"Deleted source file: {fpath}")
            except Exception as e:
              print(f"Warning: could not delete {fpath}: {e}")
      else:
        # fallback: try removing the returned audio_path only
        if audio_path and os.path.exists(audio_path):
          try:
            os.remove(audio_path)
            print(f"Deleted source audio: {audio_path}")
          except Exception as e:
            print(f"Warning: could not delete {audio_path}: {e}")
    except Exception as e:
      print(f"Warning during cleanup: {e}")

    return clips
  except Exception as e:
    print("Error:", e)
    raise

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes


@app.route("/process", methods=["POST"])
def api_process():
  """Accept JSON {"url": "...", "chunk": 5000} and return list of clips with URLs."""
  payload = request.get_json(silent=True)
  if not payload:
    return jsonify({"error": "invalid json"}), 400
  url = payload.get('url')
  chunk = int(payload.get('chunk', 5000))
  if not url:
    return jsonify({"error": "missing url"}), 400

  clips = process_youtube(url, videos_dir=payload.get('videos_dir', 'videos'), clips_dir=payload.get('clips_dir', 'clips'), chunk_ms=chunk)

  # Build public URLs for each clip relative to the clips directory
  clip_infos = []
  for clip in clips:
    # clip is a path like clips/<id>/clip_0000.wav or clips/clip_0000.wav
    try:
      rel = os.path.relpath(clip, start=os.path.join(os.getcwd(), payload.get('clips_dir', 'clips')))
    except Exception:
      rel = os.path.basename(clip)
    rel_url = rel.replace('\\', '/').lstrip('./')
    full_url = request.host_url.rstrip('/') + '/clips/' + rel_url
    clip_infos.append({"filename": rel_url, "url": full_url})

  return jsonify({"clips": clip_infos})


@app.route("/upload", methods=["POST"])
def api_upload():
  """Accept video/audio file upload and process it into clips."""
  if 'file' not in request.files:
    return jsonify({"error": "no file provided"}), 400
  
  file = request.files['file']
  if file.filename == '':
    return jsonify({"error": "no file selected"}), 400
  
  chunk = int(request.form.get('chunk', 5000))
  
  # Generate unique ID for this upload
  upload_id = str(uuid.uuid4())[:8]
  
  # Save uploaded file
  videos_dir = 'videos'
  os.makedirs(videos_dir, exist_ok=True)
  
  # Get file extension and create safe filename
  ext = os.path.splitext(secure_filename(file.filename))[1]
  temp_file = os.path.join(videos_dir, f"{upload_id}{ext}")
  file.save(temp_file)
  
  try:
    # Convert to WAV if needed
    wav_file = os.path.join(videos_dir, f"{upload_id}.wav")
    audio = AudioSegment.from_file(temp_file)
    audio.export(wav_file, format="wav")
    
    # Split into clips
    clips_dir = os.path.join('clips', upload_id)
    clips = split_audio(wav_file, chunk_length_ms=chunk, output_dir=clips_dir)
    
    # Cleanup temp files
    try:
      os.remove(temp_file)
      if temp_file != wav_file:
        os.remove(wav_file)
    except Exception as e:
      print(f"Warning during cleanup: {e}")
    
    # Build clip URLs
    clip_infos = []
    for clip in clips:
      rel = os.path.relpath(clip, start=os.path.join(os.getcwd(), 'clips'))
      rel_url = rel.replace('\\', '/').lstrip('./')
      full_url = request.host_url.rstrip('/') + '/clips/' + rel_url
      clip_infos.append({"filename": rel_url, "url": full_url})
    
    return jsonify({"clips": clip_infos})
  
  except Exception as e:
    # Cleanup on error
    try:
      if os.path.exists(temp_file):
        os.remove(temp_file)
    except:
      pass
    return jsonify({"error": str(e)}), 500


@app.route("/save-recording", methods=["POST"])
def save_recording():
  """Save a single audio recording and return its URL."""
  if 'audio' not in request.files:
    return jsonify({"error": "no audio provided"}), 400
  
  audio_file = request.files['audio']
  if audio_file.filename == '':
    return jsonify({"error": "no file selected"}), 400
  
  # Generate unique ID for this recording
  recording_id = str(uuid.uuid4())[:8]
  label = request.form.get('label', '')
  category = request.form.get('category', 'urban')
  
  # Save recording
  clips_dir = os.path.join('clips', 'recordings')
  os.makedirs(clips_dir, exist_ok=True)
  
  filename = f"recording_{recording_id}.wav"
  filepath = os.path.join(clips_dir, filename)
  audio_file.save(filepath)
  
  # Convert to proper format (mono, 16kHz)
  try:
    audio = AudioSegment.from_file(filepath)
    audio = audio.set_channels(1).set_frame_rate(16000)
    audio.export(filepath, format="wav")
  except Exception as e:
    print(f"Warning: could not process audio: {e}")
  
  # Save to dataset if label provided
  if label:
    csv_path = os.path.join(os.getcwd(), 'dataset.csv')
    rel_filename = f"recordings/{filename}"
    
    # Check if file exists, if not create with header
    file_exists = os.path.exists(csv_path)
    
    with open(csv_path, 'a', newline='', encoding='utf-8') as f:
      writer = csv.DictWriter(f, fieldnames=['filename', 'label', 'category'])
      if not file_exists:
        writer.writeheader()
      writer.writerow({'filename': rel_filename, 'label': label, 'category': category})
  
  rel_url = f"recordings/{filename}"
  full_url = request.host_url.rstrip('/') + '/clips/' + rel_url
  
  return jsonify({"filename": rel_url, "url": full_url})


@app.route('/clips/<path:filename>', methods=['GET'])
def serve_clip(filename):
  """Serve clip files from the clips directory."""
  clips_root = os.path.join(os.getcwd(), 'clips')
  # Security: prevent path traversal
  safe_path = os.path.normpath(os.path.join(clips_root, filename))
  if not safe_path.startswith(clips_root):
    abort(404)
  dirpath = os.path.dirname(filename)
  basename = os.path.basename(filename)
  send_dir = clips_root if dirpath == '' else os.path.join(clips_root, dirpath)
  return send_from_directory(send_dir, basename)


@app.route('/labels', methods=['POST'])
def receive_labels():
  """Accept JSON {"labels": [{"filename":"id/clip_0000.wav","label":"..."},...], "category":"urban", "video_id":"...", "video_url":"..."} and append to dataset.csv."""
  payload = request.get_json(silent=True)
  if not payload:
    return jsonify({"error": "invalid json"}), 400
  labels = payload.get('labels')
  if not labels or not isinstance(labels, list):
    return jsonify({"error": "labels must be a list"}), 400
  
  # Get category and video metadata
  category = payload.get('category', 'urban')  # default to urban
  video_id = payload.get('video_id', '')
  video_url = payload.get('video_url', '')

  csv_path = os.path.join(os.getcwd(), 'dataset.csv')
  # Load existing filenames to avoid duplicates
  existing = set()
  if os.path.exists(csv_path):
    try:
      with open(csv_path, newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
          if not row:
            continue
          fn = row.get('filename')
          if fn:
            existing.add(fn)
    except Exception as e:
      return jsonify({"error": f"could not read existing dataset: {e}"}), 500

  write_header = not os.path.exists(csv_path)
  added = 0
  skipped = 0
  skipped_items = []
  try:
    with open(csv_path, 'a', newline='', encoding='utf-8') as f:
      writer = csv.writer(f)
      if write_header:
        writer.writerow(['filename', 'label', 'category'])
      for item in labels:
        fname = item.get('filename')
        lab = item.get('label')
        if not fname:
          continue
        # Keep full filename with video ID (e.g., "VIDEO_ID/clip_0000.wav")
        key = str(fname).strip()
        
        if key in existing:
          skipped += 1
          skipped_items.append(key)
          continue
        writer.writerow([key, lab, category])
        existing.add(key)
        added += 1
  except Exception as e:
    return jsonify({"error": str(e)}), 500

  return jsonify({"status": "ok", "added": added, "skipped": skipped, "skipped_examples": skipped_items[:10]})


@app.route('/history', methods=['GET'])
def get_history():
  """Return all labeled videos grouped by category."""
  csv_path = os.path.join(os.getcwd(), 'dataset.csv')
  
  if not os.path.exists(csv_path):
    return jsonify({"categories": {}})
  
  try:
    videos_by_category = {}
    video_stats = {}  # Track stats per video_id
    
    with open(csv_path, newline='', encoding='utf-8') as f:
      reader = csv.DictReader(f)
      for row in reader:
        if not row:
          continue
        
        category = row.get('category', 'urban')
        filename = row.get('filename', '')
        
        # Extract video_id from filename (e.g., "VIDEO_ID/clip_0000.wav" -> "VIDEO_ID")
        video_id = filename.split('/')[0] if '/' in filename else 'unknown'
        
        # Initialize category if needed
        if category not in videos_by_category:
          videos_by_category[category] = {}
        
        # Track video info and clip count
        if video_id not in video_stats:
          video_stats[video_id] = {
            'video_id': video_id,
            'video_url': '',  # Not stored in CSV anymore
            'category': category,
            'clip_count': 0
          }
        
        video_stats[video_id]['clip_count'] += 1
    
    # Group videos by category
    for video_id, stats in video_stats.items():
      category = stats['category']
      if category not in videos_by_category:
        videos_by_category[category] = []
      if not isinstance(videos_by_category[category], list):
        videos_by_category[category] = []
      videos_by_category[category].append(stats)
    
    return jsonify({"categories": videos_by_category})
    
  except Exception as e:
    return jsonify({"error": f"could not read history: {e}"}), 500


if __name__ == "__main__":
  import argparse

  parser = argparse.ArgumentParser(description="Download YouTube audio and split into clips or run server.")
  parser.add_argument("url", nargs="?", help="YouTube URL to process (when running in CLI mode)")
  parser.add_argument("--chunk", type=int, default=5000, help="Clip length in milliseconds (default 5000)")
  parser.add_argument("--videos-dir", default="videos", help="Directory to save downloaded audio")
  parser.add_argument("--clips-dir", default="clips", help="Directory to save clips")
  parser.add_argument("--no-serve", action='store_true', help="Run in CLI mode instead of starting the Flask server")
  parser.add_argument("--host", default='0.0.0.0', help="Host for Flask server")
  parser.add_argument("--port", type=int, default=5000, help="Port for Flask server")
  args = parser.parse_args()

  # Default behavior: run the Flask backend server. Pass --no-serve to use CLI mode.
  if not args.no_serve:
    print(f"Starting server on {args.host}:{args.port}")
    app.run(host=args.host, port=args.port)
  else:
    # CLI mode: process a single URL passed as positional arg or prompt for it
    url = args.url or input("YouTube URL: ").strip()
    if not url:
      print("No URL provided. Exiting.")
    else:
      process_youtube(url, videos_dir=args.videos_dir, clips_dir=args.clips_dir, chunk_ms=args.chunk)
