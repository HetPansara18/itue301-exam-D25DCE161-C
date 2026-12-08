import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, logout } = useAuth();
  return (
    <header className="topbar">
      <Link className="brand" to="/">Swift<span>Parcel</span></Link>
      <nav aria-label="Main navigation">
        {customer && <>
          <NavLink to="/book">Book parcel</NavLink>
          <NavLink to="/my-parcels">My parcels</NavLink>
          {customer.role === 'agent' && <NavLink to="/agent">Agent panel</NavLink>}
        </>}
      </nav>
      {customer
        ? <button className="button button-quiet" onClick={logout}>Sign out</button>
        : <span className="nav-note">Courier booking & tracking</span>}
    </header>
  );
}
