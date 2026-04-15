import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD format
  timeIn: { type: Date },
  timeOut: { type: Date },
  status: { type: String, enum: ['Present', 'Absent'], default: 'Present' }
}, { timestamps: true });

export const Attendance = mongoose.model('Attendance', attendanceSchema);
