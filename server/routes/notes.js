const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/', async (req, res) => {
  const { search, tag } = req.query;
  const query = {};
  if (search) query.$or = [
    { title: { $regex: search, $options: 'i' } },
    { content: { $regex: search, $options: 'i' } }
  ];
  if (tag) query.tags = tag;
  const notes = await Note.find(query).sort({ pinned: -1, createdAt: -1 });
  res.json(notes);
});

router.post('/', upload.array('attachments', 5), async (req, res) => {
  const { title, content, tags, color, pinned } = req.body;
  const attachments = (req.files || []).map(f => ({
    filename: f.filename,
    originalname: f.originalname,
    mimetype: f.mimetype
  }));
  const note = await Note.create({
    title, content,
    tags: tags ? JSON.parse(tags) : [],
    color: color || '#ffffff',
    pinned: pinned === 'true',
    attachments
  });
  res.status(201).json(note);
});

router.put('/:id', upload.array('attachments', 5), async (req, res) => {
  const { title, content, tags, color, pinned, keepAttachments } = req.body;
  const existing = await Note.findById(req.params.id);
  const kept = keepAttachments ? JSON.parse(keepAttachments) : [];
  // delete removed attachments from disk
  (existing.attachments || []).forEach(a => {
    if (!kept.find(k => k.filename === a.filename)) {
      const filePath = path.join(__dirname, '../uploads', a.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
  });
  const newAttachments = (req.files || []).map(f => ({
    filename: f.filename,
    originalname: f.originalname,
    mimetype: f.mimetype
  }));
  const note = await Note.findByIdAndUpdate(req.params.id, {
    title, content,
    tags: tags ? JSON.parse(tags) : [],
    color: color || '#ffffff',
    pinned: pinned === 'true',
    attachments: [...kept, ...newAttachments]
  }, { new: true });
  res.json(note);
});

router.delete('/:id', async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  (note?.attachments || []).forEach(a => {
    const filePath = path.join(__dirname, '../uploads', a.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  });
  res.json({ message: 'Note deleted' });
});

module.exports = router;
