import { useState, useEffect } from 'react';
import { getEvents, getMyRsvps, rsvpEvent, cancelRsvp } from '../api';
import { useAuth } from '../useAuth';
import EventCard from '../components/EventCard';
import StatCard from '../components/StatCard';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];

async function fetchHomeData(currentUser) {
  const eventList = await getEvents();
  const rsvpIds = currentUser ? (await getMyRsvps()).map((e) => e.id) : [];
  return { eventList, rsvpIds };
}

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [myIds, setMyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    let cancelled = false;
    fetchHomeData(user)
      .then(({ eventList, rsvpIds }) => {
        if (!cancelled) {
          setEvents(eventList);
          setMyIds(rsvpIds);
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
  }, [user]);

  async function toggleRegister(id) {
    try {
      if (myIds.includes(id)) {
        await cancelRsvp(id);
      } else {
        await rsvpEvent(id);
      }
      const { eventList, rsvpIds } = await fetchHomeData(user);
      setEvents(eventList);
      setMyIds(rsvpIds);
    } catch (err) {
      alert(err.message);
    }
  }

  const filtered = events.filter(
    (e) =>
      e.title.toLowerCase().includes(search.toLowerCase()) &&
      (category === 'All' || e.category === category)
  );

  if (loading) {
    return <main className='container'><p>Loading events...</p></main>;
  }
  if (error) {
    return (
      <main className='container'>
        <p role='alert' className='error'>Could not load events: {error}</p>
      </main>
    );
  }

  return (
    <main className='container'>
      <header className='page-header'>
        <h1>Campus Events</h1>
        <p className='muted'>Discover upcoming club events and reserve your seat</p>
      </header>

      <section className='stats'>
        <StatCard label='Total events' value={events.length} />
        <StatCard label='Showing' value={filtered.length} />
        <StatCard label='My RSVPs' value={myIds.length} />
      </section>

      <section className='controls'>
        <input
          type='text'
          placeholder='Search events by title...'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label='Search events'
        />
        <div className='chips'>
          {categories.map((c) => (
            <button
              key={c}
              className={c === category ? 'chip active' : 'chip'}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className='empty-state'>No events match your search or selected category.</div>
      ) : (
        <section className='grid'>
          {filtered.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              isRegistered={myIds.includes(e.id)}
              onToggle={user ? toggleRegister : null}
            />
          ))}
        </section>
      )}
    </main>
  );
}
