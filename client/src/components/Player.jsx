import React, { useEffect, useRef, useState } from 'react'
import { Shuffle, Repeat, SkipBack, SkipForward, Play, Pause, Volume2 } from 'lucide-react'

export default function Player({ onLogout }) {
  const audioRef = useRef(null)
  const [songs, setSongs] = useState([])
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [shuffled, setShuffled] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [progress, setProgress] = useState(0)
  const [dur, setDur] = useState(0)
  const [vol, setVol] = useState(0.8)

  useEffect(() => { load() }, [])
  async function load() {
    const res = await fetch('/api/songs', { headers: { Authorization: 'Bearer ' + localStorage.getItem('lovify-token') } })
    setSongs(await res.json())
  }

  // Play song at index
  useEffect(() => {
    function onPlayAt(e) { 
      if(typeof e.detail === 'number') {
        setI(e.detail)
      } else if(typeof e.detail === 'object') {
        const idx = songs.findIndex(s => s.id === e.detail.id)
        if(idx >= 0) setI(idx)
      }
      setPlaying(true) 
    }

    function onAutoSong(e) {
      const songObj = e.detail
      const idx = songs.findIndex(s => s.id === songObj.id)
      if(idx >= 0) setI(idx)
      setPlaying(true)
    }

    window.addEventListener('lovify:playAt', onPlayAt)
    window.addEventListener('lovify:autoSong', onAutoSong)

    return () => {
      window.removeEventListener('lovify:playAt', onPlayAt)
      window.removeEventListener('lovify:autoSong', onAutoSong)
    }
  }, [songs])

  // Play/pause and volume
  useEffect(() => { if(audioRef.current) playing ? audioRef.current.play().catch(()=>{}) : audioRef.current.pause() }, [playing, i])
  useEffect(() => { if(audioRef.current) audioRef.current.volume = vol }, [vol])

  // Step song
  function step(next=true) {
    if(!songs.length) return
    if(shuffled) {
      let n = Math.floor(Math.random() * songs.length)
      if(n === i && songs.length > 1) n = (i + 1) % songs.length
      setI(n)
    } else {
      setI((i + (next ? 1 : -1) + songs.length) % songs.length)
    }
    setPlaying(true)
  }

  function onTime() { 
    const a = audioRef.current
    setProgress(a.currentTime)
    setDur(a.duration || 0)
  }

  function seek(e) { 
    const v = Number(e.target.value)
    audioRef.current.currentTime = v
    setProgress(v)
  }

  function onEnded() { 
    if(repeat) { 
      audioRef.current.currentTime = 0
      audioRef.current.play() 
    } else step(true) 
  }

  function handleLogout() {
    if(audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    if(onLogout) onLogout()
  }

  const s = songs[i] || {}

  function formatTime(t) {
    if(!t) return "0:00"
    const m = Math.floor(t/60)
    const s = Math.floor(t%60)
    return `${m}:${s < 10 ? '0'+s : s}`
  }

  return (
    <footer className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-black/60 p-2 md:p-4 z-50 pointer-events-none">
      <div className="flex flex-col md:flex-row items-center justify-between max-w-4xl mx-auto gap-2 pointer-events-auto">
        {/* Song Info */}
        <div className="flex items-center gap-3 min-w-0">
          <img 
            className="w-12 h-12 rounded-xl object-cover" 
            src={s.coverUrl || '/uploads/cover-placeholder.png'} 
            alt={s.title || 'Cover'} 
          />
          <div className="truncate">
            <div className="font-semibold truncate">{s.title || '—'}</div>
            <div className="text-xs text-white/60 truncate">{s.artist || '—'}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button onClick={() => step(false)}><SkipBack size={20} /></button>
          <button onClick={() => setPlaying(p => !p)}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
          <button onClick={() => step(true)}><SkipForward size={20} /></button>
          <button className={shuffled ? 'ring-2 ring-sky-400' : ''} onClick={() => setShuffled(s => !s)}><Shuffle size={20} /></button>
          <button className={repeat ? 'ring-2 ring-sky-400' : ''} onClick={() => setRepeat(r => !r)}><Repeat size={20} /></button>
        </div>

        {/* Progress & Volume */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-xs text-white/60">{formatTime(progress)}</span>
          <input type="range" min="0" max={dur || 0} value={progress} onChange={seek} className="w-32"/>
          <span className="text-xs text-white/60">{formatTime(dur)}</span>
          <div className="flex items-center gap-2">
            <Volume2 size={16} className="text-white/60" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={vol}
              onChange={(e) => setVol(Number(e.target.value))}
              className="w-24"
            />
          </div>
        </div>

        {/* Optional Logout Button inside player (if needed) */}
        <button 
          onClick={handleLogout} 
          className="absolute right-4 bottom-16 bg-pink-600 text-white px-3 py-1 rounded-md text-sm hover:bg-pink-500"
        >
          Logout
        </button>
      </div>
      <audio ref={audioRef} src={s.audioUrl} onTimeUpdate={onTime} onEnded={onEnded} />
    </footer>
  )
}
