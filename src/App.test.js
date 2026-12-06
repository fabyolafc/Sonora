import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

test('renders the home page with navigation and featured artists', async () => {
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>
  );
  expect(await screen.findByText('Artistas populares')).toBeInTheDocument();
  expect(screen.getAllByText('Início').length).toBeGreaterThan(0);
  expect(screen.getByText('Emicida')).toBeInTheDocument();
});
