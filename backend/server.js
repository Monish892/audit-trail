import express from 'express'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

let versions = []
let lastContent = ''

const getWords = text => {
  if (!text || typeof text !== 'string') return []
  return text
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0)
}

app.post('/save-version', (req, res) => {
  const { content } = req.body

  if (typeof content !== 'string') {
    return res.status(400).json({ msg: 'content must be a string' })
  }

  const oldWords = getWords(lastContent)
  const newWords = getWords(content)

  const oldSet = new Set(oldWords)
  const newSet = new Set(newWords)

  const addedWords = Array.from(newSet).filter(word => !oldSet.has(word))
  const removedWords = Array.from(oldSet).filter(word => !newSet.has(word))

  const oldLength = oldWords.length
  const newLength = newWords.length

  const version = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    addedWords,
    removedWords,
    oldLength,
    newLength
  }

  versions.push(version)
  lastContent = content

  return res.status(201).json({ version })
})

app.get('/versions', (req, res) => {
  return res.json({
    versions,
    currentContent: lastContent
  })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
