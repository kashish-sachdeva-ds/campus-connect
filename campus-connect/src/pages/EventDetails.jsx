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

  return (
    <main className='container'>
      <Link to='/' className='back-link'>← Back to events</Link>
      <article className='card details'>
        <span className='badge'>{event.category}</span>
        <h1>{event.title}</h1>
        <p className='muted'>Organised by {event.club}</p>
        <p>Date: {event.date}</p>
        <p>Seats: {event.registered} of {event.seats} taken</p>
        {user && user.role === 'admin' && (
          <button onClick={handleDelete} className='btn-danger'>Delete event</button>
        )}
      </article>
    </main>
  );
}
