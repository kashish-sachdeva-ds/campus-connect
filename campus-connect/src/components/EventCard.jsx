import { Link } from 'react-router-dom';

export default function EventCard({ event, isRegistered, onToggle }) {
  const seatsLeft = event.seats - event.registered;

  return (
    <article className='card'>
      <div>
        <span className='badge'>{event.category}</span>
        <h3><Link to={`/events/${event.id}`}>{event.title}</Link></h3>
        <p className='muted'>{event.club} · {event.date}</p>
      </div>
      <div className='card-footer'>
        <p className='seats'>{seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}</p>
        {onToggle ? (
          <button
            onClick={() => onToggle(event.id)}
            disabled={seatsLeft <= 0 && !isRegistered}
            className={isRegistered ? 'btn-secondary' : ''}
          >
            {isRegistered ? 'Cancel RSVP' : 'RSVP'}
          </button>
        ) : (
          <Link to='/login' className='card-link'>Login to RSVP</Link>
        )}
      </div>
    </article>
  );
}
