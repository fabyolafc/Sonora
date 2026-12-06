import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMusic } from '@fortawesome/free-solid-svg-icons';
import './MediaCard.css';

// Card for an artist, album or playlist. Pass `href` for an external link.
// `icon` and `coverStyle` set the cover when there is no image.
const MediaCard = ({
  to, href, state, image, title, subtitle, round = false, icon = faMusic, coverStyle,
}) => {
  const content = (
    <>
      <div
        className={`media-card__image ${round ? 'media-card__image--round' : ''}`}
        style={image ? undefined : coverStyle}
      >
        {image ? <img src={image} alt="" loading="lazy" /> : <FontAwesomeIcon icon={icon} />}
      </div>
      <span className="media-card__title" title={title}>{title}</span>
      {subtitle && <span className="media-card__subtitle">{subtitle}</span>}
    </>
  );

  if (href) {
    return (
      <a className="media-card" href={href} target="_blank" rel="noreferrer">
        {content}
      </a>
    );
  }
  return (
    <Link className="media-card" to={to} state={state}>
      {content}
    </Link>
  );
};

export const CardGrid = ({ children }) => <div className="card-grid">{children}</div>;

export default MediaCard;
