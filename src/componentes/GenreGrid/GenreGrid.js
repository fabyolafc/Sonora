import { Link } from 'react-router-dom';
import categories from '../../data/categories';
import './GenreGrid.css';

const GenreGrid = () => (
  <div className="genre-grid">
    {categories.map((category) => (
      <Link
        key={category.title}
        to={`/search?q=${encodeURIComponent(category.query)}`}
        className="genre-card"
        style={{ backgroundColor: category.color }}
      >
        <span>{category.title}</span>
        <img src={category.image} alt="" loading="lazy" />
      </Link>
    ))}
  </div>
);

export default GenreGrid;
