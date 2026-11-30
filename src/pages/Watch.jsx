import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getVideo, addPlayback, deleteVideo } from '../api';
import { useAuth } from '../AuthContext';
import { formatViews, timeAgo, initials } from '../utils';
import VideoCard from '../components/VideoCard';

const fmt = (s) => {
  s = Math.floor(s || 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function Watch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const videoRef = useRef(null);
  const boxRef = useRef(null);
  const loadedFor = useRef(null);

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);   // has playback been counted yet
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);

  // Load the video whenever the id changes. Opening the page counts one view.
  useEffect(() => {
    if (loadedFor.current === id) return;   // skip the StrictMode double run
  loadedFor.current = id;

    setData(null); setError(''); setPlaying(false);
    setStarted(false); setTime(0); setBuffered(0);
    getVideo(id).then(setData).catch((e) => setError(e.message));
    window.scrollTo(0, 0);
  }, [id]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    v.paused ? v.play() : v.pause();
  };

  const remove = async () => {
    if (!window.confirm('Delete this video?')) return;
    try {
      await deleteVideo(id);
      navigate('/');
    } catch (e) {
      alert(e.message);
    }
  };

  const onPlay = () => {
    setPlaying(true);
    // Count the playback only once per opened video.
    if (!started) {
      setStarted(true);
      addPlayback(id).catch(() => {});
    }
  };

  const onProgress = () => {
    const v = videoRef.current;
    if (v && v.buffered.length) setBuffered(v.buffered.end(v.buffered.length - 1));
  };

  const seek = (e) => {
    const v = videoRef.current;
    if (!v || !isFinite(v.duration)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
  };

  const fullscreen = () => {
    const el = boxRef.current;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  // When the video ends, open the first recommended video (it autoplays).
  const onEnded = () => {
    setPlaying(false);
    const next = data?.recommendations?.[0];
    if (next) navigate(`/video/${next.video_id}`, { state: { autoplay: true } });
  };

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading...</p>;

  const v = data.video;
  const pct = (n) => (duration ? Math.min(100, (n / duration) * 100) : 0);

  return (
    <div className="watch">
      <div className="watch-main">
        <div className="player" ref={boxRef}>
          <video
            ref={videoRef}
            src={v.video_url}
            autoPlay={history.state?.usr?.autoplay}
            onClick={toggle}
            onPlay={onPlay}
            onPause={() => setPlaying(false)}
            onEnded={onEnded}
            onTimeUpdate={(e) => setTime(e.target.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.target.duration)}
            onDurationChange={(e) => setDuration(e.target.duration)}
            onProgress={onProgress}
          />
          {!playing && <div className="player-title">{v.name}</div>}
          {!playing && <button className="big-play" onClick={toggle}>▶</button>}

          <div className="controls">
          <div className="bar-hit" onClick={seek}>
            <div className="bar">
                <div className="bar-buffered" style={{ width: `${pct(buffered)}%` }} />
                <div className="bar-active" style={{ width: `${pct(time)}%` }} />
            </div>
            </div>
            <div className="control-row">
              <button onClick={toggle}>{playing ? '⏸' : '▶'}</button>
              <span>{fmt(time)} / {fmt(duration)}</span>
              <span className="spacer" />
              <button onClick={fullscreen}>⛶</button>
            </div>
          </div>
        </div>

        <h1 className="watch-title">{v.name}</h1>
        <div className="watch-meta">
            <div className="avatar">{initials(v.owner_firstname, v.owner_lastname)}</div>
            <div>
                <div>{v.owner}</div>
                <div className="muted">
                {formatViews(v.view_count)} views · {timeAgo(v.added_timestamp)} · {v.length}
                </div>
            </div>
            {user && user.username === v.owner && (
                <button className="btn small danger" onClick={remove}>Delete</button>
            )}
        </div>
        {v.description && <div className="desc">{v.description}</div>}
      </div>

      <aside className="watch-side">
        {data.recommendations.map((r) => (
          <VideoCard key={r.video_id} video={r} compact />
        ))}
      </aside>
    </div>
  );
}