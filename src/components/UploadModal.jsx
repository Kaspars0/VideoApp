import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideo } from '../api';
import { clean } from '../utils';

const fmtLength = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Capture one frame from the video file as a JPEG File.
function captureThumbnail(file) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('video');
    el.preload = 'metadata';
    el.muted = true;
    el.playsInline = true;
    const url = URL.createObjectURL(file);
    el.src = url;

    el.onloadedmetadata = () => {
      // Jump to 10% into the video (at least 0.1s) so it isn't a black first frame.
      el.currentTime = Math.max(0.1, el.duration * 0.1);
    };

    el.onseeked = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = Math.round((el.videoHeight / el.videoWidth) * 640) || 360;
      canvas.getContext('2d').drawImage(el, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) => (blob ? resolve(new File([blob], 'thumb.jpg', { type: 'image/jpeg' })) : reject()),
        'image/jpeg',
        0.85
      );
    };

    el.onerror = () => { URL.revokeObjectURL(url); reject(); };
  });
}

export default function UploadModal({ onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', category: '', tags: '', description: '' });
  const [video, setVideo] = useState(null);
  const [thumb, setThumb] = useState(null);
  const [length, setLength] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: clean(e.target.value) });

  const [preview, setPreview] = useState('');

  const pickVideo = async (e) => {
    const file = e.target.files[0];
    setVideo(file || null);
    setLength('');
    setThumb(null);
    setPreview('');
    if (!file) return;

    // Read the real duration.
    const el = document.createElement('video');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      setLength(fmtLength(el.duration));
      URL.revokeObjectURL(el.src);
    };
    el.src = URL.createObjectURL(file);

    // Generate the thumbnail automatically.
    try {
      const img = await captureThumbnail(file);
      setThumb(img);
      setPreview(URL.createObjectURL(img));
    } catch {
      setError('Could not create a thumbnail automatically. Please choose one.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!video || !thumb) return setError('Choose a video file and a thumbnail.');
    if (!length) return setError('Could not read the video length. Try another file.');

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('category', form.category);
    fd.append('length', length);
    if (form.description) fd.append('description', form.description);
    form.tags.split(',').map((t) => t.trim()).filter(Boolean)
      .forEach((t) => fd.append('tags[]', t));
    fd.append('video', video);
    fd.append('thumbnail', thumb);

    setBusy(true);
    try {
      const res = await uploadVideo(fd);
      onClose();
      navigate(`/video/${res.video_id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>Upload video</h2>
        {error && <div className="error">{error}</div>}
        <input placeholder="Name" value={form.name} onChange={set('name')} required />
        <input placeholder="Category" value={form.category} onChange={set('category')} required />
        <input placeholder="Tags (comma separated)" value={form.tags} onChange={set('tags')} />
        <textarea placeholder="Description" value={form.description} onChange={set('description')} rows={3} />
        <label className="file">Video file
          <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={pickVideo} />
        </label>
        {length && <div className="muted">Length: {length}</div>}
        {preview && <img src={preview} alt="Thumbnail preview" className="thumb-preview" />}
        <label className="file">Thumbnail {preview ? '(auto-generated, or choose your own)' : ''}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files[0];
              if (!f) return;
              setThumb(f);
              setPreview(URL.createObjectURL(f));
            }}
          />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
}