import { lazy, Suspense } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './useAuth';

// These pages are downloaded only when the user visits them
const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Predict = lazy(() => import('./pages/Predict'));

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className='nav'>
        <nav className='nav-inner'>
          <NavLink to='/' end className='brand'>CampusConnect</NavLink>
          <div className='nav-links'>
            <NavLink to='/' end>Events</NavLink>
            <NavLink to='/predict'>Placement Predictor</NavLink>
            {user && user.role === 'admin' && <NavLink to='/create'>Create Event</NavLink>}
          </div>
          <div className='nav-actions'>
            {user ? (
              <>
                <span className='nav-user'>{user.name} ({user.role})</span>
                <button className='link-button' onClick={logout}>Logout</button>
              </>
            ) : (
              <>
                <NavLink to='/login'>Login</NavLink>
                <NavLink to='/register'>Register</NavLink>
              </>
            )}
          </div>
        </nav>
      </header>
      <Suspense fallback={<main className='container'><p className='muted'>Loading page...</p></main>}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/events/:id' element={<EventDetails />} />
          <Route
            path='/create'
            element={
              <ProtectedRoute role='admin'>
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/predict' element={<Predict />} />
          <Route path='*' element={<main className='container'><p>Page not found</p></main>} />
        </Routes>
      </Suspense>
    </>
  );
}
