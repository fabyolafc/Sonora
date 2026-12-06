import { useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LibraryProvider } from './context/LibraryContext';
import { PlayerProvider } from './context/PlayerContext';
import Sidebar from './componentes/Sidebar/Sidebar';
import Header from './componentes/Header/Header';
import PlayerBar from './componentes/PlayerBar/PlayerBar';
import MobileNav from './componentes/MobileNav/MobileNav';
import Home from './pages/Home';
import Search from './pages/Search';
import Artist from './pages/Artist';
import Album from './pages/Album';
import Library from './pages/Library';
import Playlist, { LikedSongs } from './pages/Playlist';
import Callback from './pages/Callback';
import './App.css';

const NotFound = () => (
  <div className="page status">
    <h2>Página não encontrada</h2>
    <Link to="/" className="link">Voltar ao início</Link>
  </div>
);

function Layout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();

  // The main area scrolls on its own, so go back to its top on each page.
  useEffect(() => {
    mainRef.current?.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <div className="app__sidebar">
        <Sidebar />
      </div>
      <main className="app__main" ref={mainRef}>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/artist/:source/:id" element={<Artist />} />
          <Route path="/album/:source/:id" element={<Album />} />
          <Route path="/library" element={<Library />} />
          <Route path="/liked" element={<LikedSongs />} />
          <Route path="/playlist/:id" element={<Playlist />} />
          <Route path="/callback" element={<Callback />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <div className="app__player">
        <PlayerBar />
      </div>
      <div className="app__nav">
        <MobileNav />
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <LibraryProvider>
        <PlayerProvider>
          <Layout />
        </PlayerProvider>
      </LibraryProvider>
    </AuthProvider>
  );
}

export default App;
