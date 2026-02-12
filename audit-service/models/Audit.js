const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  action: {
    type: String,
    enum: ['LOGIN', 'CREATE_USER'],
    required: true
  },
  performedBy: {
    type: String,
    required: true
  },
  targetUser: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Audit', auditSchema);
