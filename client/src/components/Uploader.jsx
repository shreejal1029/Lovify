import React, { useState } from 'react'

export default function Uploader(){
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [album, setAlbum] = useState('')
  const [year, setYear] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [description, setDescription] = useState('')
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e){
    e.preventDefault()
    if(!file){ setMsg('Pick a file'); return; }
    setLoading(true); setMsg('Uploading…')
    const fd = new FormData()
    fd.append('file', file)
    const up = await fetch('/api/upload', { method: 'POST', body: fd, ...auth() })
    const { url } = await up.json()
    const res = await fetch('/api/songs', { method:'POST', headers: { 'Content-Type':'application/json', ...auth().headers }, body: JSON.stringify({ title, artist, album, year, audioUrl: url, coverUrl, description, tags: ['love'] }) })
    const song = await res.json()
    if(song.error){ setMsg(song.error); setLoading(false); return; }
    setMsg('Saved!')
    setLoading(false)
    setFile(null); setTitle(''); setArtist(''); setAlbum(''); setYear(''); setCoverUrl(''); setDescription('')
  }

  return (
    <section className="p-4 max-w-xl">
      <h2 className="text-xl font-semibold mb-2">Add a song (private)</h2>
      <form onSubmit={submit} className="space-y-3">
        <div><label className="label">Audio file</label><input type="file" accept="audio/*" className="input" onChange={e=>setFile(e.target.files?.[0])} required /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Title</label><input className="input" value={title} onChange={e=>setTitle(e.target.value)} required /></div>
          <div><label className="label">Artist</label><input className="input" value={artist} onChange={e=>setArtist(e.target.value)} required /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Album</label><input className="input" value={album} onChange={e=>setAlbum(e.target.value)} /></div>
          <div><label className="label">Year</label><input className="input" type="number" value={year} onChange={e=>setYear(e.target.value)} /></div>
        </div>
        <div><label className="label">Cover URL</label><input className="input" value={coverUrl} onChange={e=>setCoverUrl(e.target.value)} placeholder="/public/cover-placeholders/mac-demarco.png" /></div>
        <div><label className="label">Why this song?</label><textarea className="input h-24" value={description} onChange={e=>setDescription(e.target.value)} /></div>
        <button className="btn" disabled={loading}>{loading?'Working…':'Save'}</button>
        <div className="text-sm text-white/60">{msg}</div>
      </form>
    </section>
  )
}

function auth(){
  const t = localStorage.getItem('lovify-token')
  return { headers: { Authorization: 'Bearer ' + t } }
}
