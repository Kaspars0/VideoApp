import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { formatViews, timeAgo, initials } from '../utils';

export default function VideoCard({ video, compact = false, onDelete }) {
  const { user } = useAuth();
  const ini = initials(video.owner_firstname, video.owner_lastname);
  const mine = user && user.username === video.owner;

  return (
    <div className={compact ? 'card compact' : 'card'}>
      <Link to={`/video/${video.video_id}`} className="thumb">
        <img src={video.thumbnail} alt="" />
        <span className="length">{video.length}</span>
      </Link>
      <div className="card-info">
        {!compact && <div className="avatar">{ini}</div>}
        <div className="card-text">
          <Link to={`/video/${video.video_id}`} className="card-title">{video.name}</Link>
          <div className="muted">{video.owner}</div>
          <div className="muted">
            {formatViews(video.view_count)} views · {timeAgo(video.added_timestamp)}
          </div>
          {mine && onDelete && (
            <button className="link-danger" onClick={() => onDelete(video.video_id)}>Delete</button>
          )}
        </div>
      </div>
    </div>
  );
}