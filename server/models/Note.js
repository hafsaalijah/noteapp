const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  tags: [{ type: String }],
  color: { type: String, default: '#ffffff' },
  pinned: { type: Boolean, default: false },
  attachments: [{ filename: String, originalname: String, mimetype: String }]
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);
