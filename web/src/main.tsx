import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import './index.css';
import Kiosk from './pages/Kiosk';
import Petugas from './pages/Petugas';
import TV from './pages/TV';

function Home() {
  return (
    <div className="h-full grid place-items-center">
      <div className="text-center space-y-8">
        <img src="/logo-bri.png" alt="BRI" className="h-16 mx-auto bg-white rounded-xl p-3" />
        <div className="flex gap-4">
          {[['/kiosk', 'Kiosk'], ['/petugas', 'Petugas'], ['/tv', 'TV Ruang Tunggu']].map(([to, label]) => (
            <Link key={to} to={to} className="px-8 py-4 rounded-xl bg-bri hover:bg-blue-600 text-xl font-semibold">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/kiosk" element={<Kiosk />} />
        <Route path="/petugas" element={<Petugas />} />
        <Route path="/tv" element={<TV />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);
