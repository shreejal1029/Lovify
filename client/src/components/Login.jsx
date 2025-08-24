import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('hername');
  const [password, setPassword] = useState('secretpass');
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    setMsg('Working...');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.token) onLogin(data.token);
      else setMsg(data.error || 'Login failed');
    } catch {
      setMsg('Network error. Try again.');
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-tr from-pink-500 to-pink-300">
      {/* Video or GIF background */}
      <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/path-to-your-video.mp4" type="video/mp4" />
        <img src="/path-to-your-fallback.gif" alt="Background" />
      </video>

      {/* Pink overlay */}
      <div className="absolute top-0 left-0 w-full h-full bg-pink-500/30 backdrop-blur-sm"></div>

      {/* Login Card */}
      <form 
        onSubmit={submit} 
        className="relative w-full max-w-sm bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl space-y-5 border border-pink-200/40 z-10"
      >
        <h1 className="text-3xl font-bold text-white text-center">Welcome, my love 💖</h1>
        <p className="text-pink-100/80 text-center">Enter the secret to see your surprise</p>

        <div className="flex flex-col space-y-3">
          <label className="text-pink-100 font-medium">Username</label>
          <input 
            className="p-3 rounded-xl bg-white/20 text-white placeholder-pink-100/60 focus:outline-none focus:ring-2 focus:ring-pink-400 backdrop-blur-sm"
            value={username} 
            onChange={e => setUsername(e.target.value)} 
            placeholder="Enter username"
          />
        </div>

        <div className="flex flex-col space-y-3">
          <label className="text-pink-100 font-medium">Password</label>
          <input 
            type="password" 
            className="p-3 rounded-xl bg-white/20 text-white placeholder-pink-100/60 focus:outline-none focus:ring-2 focus:ring-pink-400 backdrop-blur-sm"
            value={password} 
            onChange={e => setPassword(e.target.value)} 
            placeholder="Enter password"
          />
        </div>

        <button 
          type="submit" 
          className="w-full py-3 bg-pink-400 hover:bg-pink-500 text-white font-semibold rounded-xl shadow-lg transition duration-300"
        >
          Enter
        </button>

        {msg && <div className="text-center text-pink-100/80 text-sm">{msg}</div>}
      </form>
    </div>
  );
}
