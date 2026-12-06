import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

export const Loading = ({ text = 'Carregando...' }) => (
  <div className="status" role="status">
    <FontAwesomeIcon icon={faSpinner} spin /> {text}
  </div>
);

export const ErrorMessage = ({ error }) => (
  <div className="status status--error" role="alert">
    {error?.message || 'Algo deu errado.'}
  </div>
);

export const Section = ({ title, children }) => (
  <section className="section">
    <h2 className="section__title">{title}</h2>
    {children}
  </section>
);
