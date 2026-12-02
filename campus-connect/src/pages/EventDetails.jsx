import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getEvent, deleteEvent } from '../api';
import { useAuth } from '../useAuth';

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getEvent(id)
      .then((data) => {
        if (!cancelled) {
          setEvent(data);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleDelete() {
    try {
      await deleteEvent(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className='container'><p>Loading...</p></main>;
  if (error) return <main className='container'><p role='alert' className='error'>{error}</p></main>;

  const occupancy = event ? Math.min(100, Math.round((event.registered / event.seats) * 100)) : 0;

  return (
    <main className='container'>
      <Link to='/' className='back-link'>← Back to events</Link>
      <article className='card details'>
        <div>
          <span className='badge'>{event.category}</span>
          <h1 style={{ marginTop: '12px' }}>{event.title}</h1>
          <p className='muted'>Organised by {event.club}</p>
        </div>

        <div className='details-grid'>
          <div>
            <span className='detail-label'>Date</span>
            <span className='detail-value'>{event.date}</span>
          </div>
          <div>
            <span className='detail-label'>Registered</span>
            <span className='detail-value'>{event.registered} / {event.seats}</span>
          </div>
          <div>
            <span className='detail-label'>Seats Left</span>
            <span className='detail-value'>{Math.max(0, event.seats - event.registered)}</span>
          </div>
        </div>

        <div className='bar' style={{ marginBottom: 0 }}>
          <div className='bar-fill' style={{ width: `${occupancy}%` }} />
        </div>

        {user && user.role === 'admin' && (
          <button onClick={handleDelete} className='btn-danger'>Delete event</button>
        )}
      </article>
    </main>
  );
}
