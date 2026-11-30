import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideo } from '../api';
import { clean } from '../utils';

const fmtLength = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function UploadModal({ onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', category: '', tags: '', description: '' });
  const [video, setVideo] = useState(null);
  const [thumb, setThumb] = useState(null);
  const [length, setLength] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: clean(e.target.value) });

  // Read the real duration from the chosen video file.
  const pickVideo = (e) => {
    const file = e.target.files[0];
    setVideo(file || null);
    setLength('');
    if (!file) return;
    const el = document.createElement('video');
    el.preload = 'metadata';
    el.onloadedmetadata = () => {
      setLength(fmtLength(el.duration));
      URL.revokeObjectURL(el.src);
    };
    el.src = URL.createObjectURL(file);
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
        <label className="file">Thumbnail
          <input type="file" accept="image/*" onChange={(e) => setThumb(e.target.files[0] || null)} />
        </label>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </div>
  );
}