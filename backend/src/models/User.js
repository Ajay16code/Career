const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  assessmentScore: { type: Number, default: 0 },
  skills: { type: Object, default: {} },
  interests: { type: [String], default: [] },
  lastAssessment: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
