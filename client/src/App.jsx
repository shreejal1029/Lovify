import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import { Heart, Music, Upload as UploadIcon, LogOut } from 'lucide-react'
import Login from './components/Login.jsx'
import Playlist from './components/Playlist.jsx'
import Uploader from './components/Uploader.jsx'
import LoveLetter from './components/LoveLetter.jsx'
import Player from './components/Player.jsx'

export default function App(){
  const [token, setToken] = useState(localStorage.getItem('lovify-token') || '')
  const nav = useNavigate()

  function onLogin(tok){
    localStorage.setItem('lovify-token', tok)
    setToken(tok)
    nav('/')
  }
  function logout(){
    localStorage.removeItem('lovify-token')
    setToken('')
    nav('/login')
  }

  return (
    <div className="min-h-screen grid md:grid-cols-[260px_1fr] body-grad">
      {/* Sidebar (hidden on mobile) */}
      <aside className="hidden md:flex flex-col gap-2 p-4 bg-black/40 border-r border-white/10">
        <div className="text-2xl font-extrabold tracking-tight">Lovify</div>
        <nav className="mt-4 space-y-1">
          <NavLink to="/" icon={<Music size={18}/>} label="Our Playlist" />
          <NavLink to="/upload" icon={<UploadIcon size={18}/>} label="Upload Song" />
          <NavLink to="/love-letter" icon={<Heart size={18}/>} label="For You" />
        </nav>
        {token && (
          <button onClick={logout} className="mt-auto btn inline-flex items-center gap-2">
            <LogOut size={16}/> Logout
          </button>
        )}
        <div className="text-xs text-white/50">Made with love — and loops.</div>
      </aside>

      {/* Main */}
      <main className="flex flex-col">
        <Routes>
          <Route path="/login" element={<Login onLogin={onLogin} />} />
          <Route path="/" element={<RequireAuth token={token}><Playlist /></RequireAuth>} />
          <Route path="/upload" element={<RequireAuth token={token}><Uploader /></RequireAuth>} />
          <Route path="/love-letter" element={<RequireAuth token={token}><LoveLetter /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <Player />
      </main>

      {/* Bottom nav for mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-black/60 backdrop-blur border-t border-white/10 grid grid-cols-3 gap-2 p-2">
        <Link className="btn justify-center" to="/">Playlist</Link>
        <Link className="btn justify-center" to="/upload">Upload</Link>
        <Link className="btn justify-center" to="/love-letter">For You</Link>
      </nav>
    </div>
  )
}

function NavLink({ to, icon, label }){
  return (
    <Link to={to} className="w-full text-left px-3 py-2 rounded-xl bg-white/0 hover:bg-white/5 text-white/80 hover:text-white transition flex items-center gap-2">
      {icon}<span>{label}</span>
    </Link>
  )
}

function RequireAuth({ token, children }){
  if(!token) return <Navigate to="/login" replace />
  return children
}
