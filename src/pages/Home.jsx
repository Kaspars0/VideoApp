import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchVideos, deleteVideo } from '../api';
import VideoCard from '../components/VideoCard';

export default function Home() {
  const [params] = useSearchParams();
  const query = params.get('query') || '';
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    searchVideos(query)
      .then((d) => { setVideos(d.videos); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [query]);

  const remove = async (id) => {
    if (!window.confirm('Delete this video?')) return;
    try {
      await deleteVideo(id);
      setVideos((list) => list.filter((v) => v.video_id !== id));
    } catch (e) {
      alert(e.message);
    }
  };
  if (loading) return <p className="muted">Loading...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!videos.length) return <p className="muted">No videos found.</p>;

  return (
    <div className="grid">
      {videos.map((v) => <VideoCard key={v.video_id} video={v} onDelete={remove} />)}
    </div>
  );
}