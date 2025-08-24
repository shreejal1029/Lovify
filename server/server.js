import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { nanoid } from 'nanoid'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000
const USER = process.env.GF_USERNAME || 'hername'
const PASS = process.env.GF_PASSWORD || 'secretpass'
const JWT_SECRET = process.env.JWT_SECRET || 'superSecretKey'

app.use(cors())
app.use(express.json())

// Static
app.use('/public', express.static(path.join(__dirname, 'public')))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Ensure folders
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const safe = (file.originalname || 'audio').replace(/[^a-z0-9\-_.]/gi, '_').toLowerCase()
    cb(null, Date.now() + '_' + safe)
  }
})
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ok = /mp3|mpeg|wav|m4a/i.test(file.mimetype) || /\.(mp3|wav|m4a)$/i.test(file.originalname || '')
    cb(ok ? null : new Error('Only audio files allowed.'), ok)
  }
})

// Data helpers
const songsPath = path.join(__dirname, 'data', 'songs.json')
const loveLetterPath = path.join(__dirname, 'data', 'loveLetter.json')

function readJSON(p) { try { return JSON.parse(fs.readFileSync(p, 'utf-8')) } catch { return [] } }
function writeJSON(p, v) { fs.writeFileSync(p, JSON.stringify(v, null, 2)) }

// Auth
function auth(req, res, next){
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if(!token) return res.status(401).json({ error: 'Missing token' })
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch(e){
    return res.status(401).json({ error: 'Invalid token' })
  }
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {}
  if (username === USER && password === PASS) {
    const token = jwt.sign({ sub: username }, JWT_SECRET, { expiresIn: '7d' })
    return res.json({ token, user: { username } })
  }
  return res.status(401).json({ error: 'Invalid credentials' })
})

// Public health
app.get('/health', (req, res) => res.json({ ok: true }))

// Protected APIs
app.get('/api/songs', auth, (req, res) => {
  const q = (req.query.q || '').toString().toLowerCase()
  let list = readJSON(songsPath)
  if (q) list = list.filter(s => (s.title + ' ' + s.artist + ' ' + (s.description||'')).toLowerCase().includes(q))
  res.json(list)
})

app.post('/api/songs', auth, (req, res) => {
  const list = readJSON(songsPath)
  const { title, artist, album, year, audioUrl, coverUrl, color, description, tags } = req.body || {}
  if (!title || !artist || !audioUrl) return res.status(400).json({ error: 'title, artist, audioUrl required' })
  const song = { id: nanoid(10), title, artist, album: album||'', year: year||'', audioUrl, coverUrl: coverUrl||'', color: color||'#22d3ee', description: description||'', tags: Array.isArray(tags)?tags:[], favorite: false, addedAt: Date.now() }
  list.push(song)
  writeJSON(songsPath, list)
  res.json(song)
})

app.patch('/api/songs/:id', auth, (req, res) => {
  const list = readJSON(songsPath)
  const idx = list.findIndex(s => s.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  const allowed = ['title','artist','album','year','audioUrl','coverUrl','color','description','tags','favorite']
  for (const k of allowed) if (k in req.body) list[idx][k] = req.body[k]
  writeJSON(songsPath, list)
  res.json(list[idx])
})

app.delete('/api/songs/:id', auth, (req, res) => {
  const list = readJSON(songsPath)
  const idx = list.findIndex(s => s.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Not found' })
  const [removed] = list.splice(idx, 1)
  writeJSON(songsPath, list)
  res.json({ ok: true, removed })
})

app.post('/api/upload', auth, upload.single('file'), (req, res) => {
  res.json({ url: `/uploads/${req.file.filename}` })
})

// Love letter
app.get('/api/love-letter', auth, (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(loveLetterPath, 'utf-8'))
    res.json(data)
  } catch {
    res.json({ title: 'For You', body: 'Write your love letter in server/data/loveLetter.json', images: [], song: null })
  }
})

// Serve built client if present
const clientDist = path.join(__dirname, '..', 'client', 'dist')
if (fs.existsSync(clientDist)) {
  app.use('/', express.static(clientDist))
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')))
} else {
  app.get('/', (req,res)=>res.send('Lovify server running. Start client: npm --prefix client run dev'))
}

app.listen(PORT, () => console.log(`💚 Lovify server on http://localhost:${PORT}`))
