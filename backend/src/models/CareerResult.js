const mongoose = require('mongoose');

const CareerResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  recommendations: Array,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CareerResult', CareerResultSchema);
