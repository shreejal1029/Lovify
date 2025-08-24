import React, { useEffect, useState, useRef } from 'react'

export default function Playlist(){
  const [songs, setSongs] = useState([])
  const [selected, setSelected] = useState(null)
  const [q, setQ] = useState('')
  const suggestedRef = useRef(null)
  const isUserScrolling = useRef(false)

  useEffect(()=>{ load() }, [])
  async function load(){
    const res = await fetch('/api/songs', { headers: { Authorization: 'Bearer ' + localStorage.getItem('lovify-token') } })
    setSongs(await res.json())
  }

  function playSong(idx){
    window.dispatchEvent(new CustomEvent('lovify:playAt', { detail: idx }))
  }

  const filteredSongs = songs.filter(s => s.title.toLowerCase().includes(q.toLowerCase()) || s.artist.toLowerCase().includes(q.toLowerCase()))

  // Auto-scroll for suggested panel (slow) but allow manual scrolling
  useEffect(() => {
    const panel = suggestedRef.current
    if(!panel) return

    let scrollAmount = 0
    let maxScroll = panel.scrollHeight - panel.clientHeight
    let direction = 1
    let animation

    function animateScroll(){
      if(!isUserScrolling.current){
        scrollAmount += 0.3 * direction  // very slow scroll
        if(scrollAmount >= maxScroll) direction = -1
        if(scrollAmount <= 0) direction = 1
        panel.scrollTop = scrollAmount
      }
      animation = requestAnimationFrame(animateScroll)
    }

    animation = requestAnimationFrame(animateScroll)

    function handleUserScroll(){
      isUserScrolling.current = true
      clearTimeout(panel._scrollTimeout)
      panel._scrollTimeout = setTimeout(() => { isUserScrolling.current = false }, 2000) // resume auto-scroll after 2s of inactivity
    }

    panel.addEventListener('scroll', handleUserScroll)

    return () => {
      cancelAnimationFrame(animation)
      panel.removeEventListener('scroll', handleUserScroll)
    }
  }, [songs])

  return (
    <section className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-pink-400 mb-4">Our Playlist</h1>

      {/* Search Bar */}
      <div className="mb-6 flex items-center gap-3">
        <input
          type="text"
          placeholder="Search songs..."
          value={q}
          onChange={e=>setQ(e.target.value)}
          className="flex-1 p-2 rounded-xl bg-black/30 placeholder-white/50 text-white"
        />
        <button className="bg-pink-400 hover:bg-pink-500 text-white px-4 py-2 rounded-xl">Search</button>
      </div>

      {/* Playlist & Suggested Songs */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Playlist Grid */}
<div className="flex-1 grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {filteredSongs.map((s, idx)=>(
    <div key={s.id} className="bg-black/40 rounded-2xl overflow-hidden cursor-pointer hover:scale-105 transition transform" 
         onClick={()=>setSelected(s)}
         style={{width:'300px', height:'500px'}}> {/* slimmer and taller */}
      <img src={s.coverUrl} className="w-full h-[300px] object-cover" />
      <div className="p-4">
        <div className="font-bold text-xl truncate">{s.title}</div>
        <div className="text-sm text-white/70 truncate">{s.artist}</div>
        {s.date && <div className="text-xs text-white/50 mt-1">{s.date}</div>}
        <p className="text-white/60 line-clamp-3 mt-2">{s.description}</p>
        <button 
          onClick={(e)=>{ e.stopPropagation(); playSong(idx) }} 
          className="mt-3 w-full bg-pink-400 hover:bg-pink-500 text-white py-2 rounded-lg font-semibold">
          ▶ Play
        </button>
      </div>
    </div>
  ))}
</div>


        {/* Suggested Songs Panel */}
        <div className="w-full lg:w-1/4 bg-black/30 rounded-2xl p-4 flex flex-col gap-4 max-h-[500px] overflow-hidden relative">
          <h2 className="text-xl font-bold text-pink-400 mb-2">Suggested Songs</h2>
          <div ref={suggestedRef} className="flex flex-col gap-3 overflow-y-auto max-h-[450px] pr-2">
            {songs.map((s, idx)=>(
              <div key={s.id} className="flex items-center gap-3 cursor-pointer hover:bg-black/50 p-2 rounded-lg"
                   onClick={()=>playSong(idx)}>
                <img src={s.coverUrl} className="w-14 h-14 object-cover rounded-lg" />
                <div className="flex-1">
                  <div className="font-semibold text-white truncate">{s.title}</div>
                  <div className="text-xs text-white/60 truncate">{s.artist}</div>
                </div>
                <button className="text-pink-400">▶</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal overlay */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-black/90 rounded-2xl max-w-lg w-full p-6 relative">
            <button onClick={()=>setSelected(null)} className="absolute top-4 right-4 text-white text-xl">&times;</button>
            <img src={selected.coverUrl} className="w-full h-64 object-cover rounded-xl mb-4" />
            <h2 className="text-2xl font-bold text-pink-400 mb-2">{selected.title}</h2>
            <p className="text-white/80 mb-2">{selected.artist}</p>
            <p className="text-white/70">{selected.description}</p>
            <button 
              onClick={()=>{ const idx = songs.findIndex(s=>s.id===selected.id); playSong(idx) }} 
              className="mt-4 w-full bg-pink-400 hover:bg-pink-500 text-white py-2 rounded-lg font-semibold">
              ▶ Play Song
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
