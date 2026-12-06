import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faSearch, faBookOpen } from '@fortawesome/free-solid-svg-icons';
import './MobileNav.css';

// Bottom navigation, only shown on phones (the sidebar is hidden there).
const MobileNav = () => (
  <nav className="mobile-nav" aria-label="Navegação principal">
    <NavLink to="/" end>
      <FontAwesomeIcon icon={faHome} />
      <span>Início</span>
    </NavLink>
    <NavLink to="/search">
      <FontAwesomeIcon icon={faSearch} />
      <span>Buscar</span>
    </NavLink>
    <NavLink to="/library">
      <FontAwesomeIcon icon={faBookOpen} />
      <span>Sua biblioteca</span>
    </NavLink>
  </nav>
);

export default MobileNav;
