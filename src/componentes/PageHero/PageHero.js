import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMusic } from '@fortawesome/free-solid-svg-icons';
import './PageHero.css';

// Top of the artist, album and playlist pages.
const PageHero = ({ image, icon = faMusic, round = false, type, title, meta, cover, color = '#535353' }) => (
  <section className="page-hero" style={{ '--hero-color': color }}>
    <div className={`page-hero__cover ${round ? 'page-hero__cover--round' : ''}`} style={cover}>
      {image ? <img src={image} alt="" /> : <FontAwesomeIcon icon={icon} />}
    </div>
    <div className="page-hero__info">
      {type && <span className="page-hero__type">{type}</span>}
      <h1 className="page-hero__title">{title}</h1>
      {meta && <div className="page-hero__meta">{meta}</div>}
    </div>
  </section>
);

export const ActionBar = ({ children }) => <div className="action-bar">{children}</div>;

export default PageHero;
