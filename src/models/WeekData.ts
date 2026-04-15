import mongoose, { Document, Schema } from 'mongoose';

const DaySchema = new Schema({
  dayNum: { type: Number, required: true },
  date: { type: String, default: '' },
  status: { type: String, enum: ['work', 'leave', 'holiday', 'medical'], default: 'work' },
  briefNotes: { type: String, default: '' },
  generatedActivity: { type: String, default: '' },
  aiGenerated: { type: Boolean, default: false },
}, { _id: false });

const TaskSchema = new Schema({
  taskNo: { type: Number, required: true },
  taskAssigned: { type: String, default: '' },
  problemsAndSolutions: { type: String, default: '' },
  lessonsLearnt: { type: String, default: '' },
  supervisorComments: { type: String, default: '' },
  mark: { type: String, default: '' },
  aiGenerated: { type: Boolean, default: false },
}, { _id: false });

const WeekDataSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  weekNum: { type: Number, required: true, min: 1, max: 24 },
  logbookNum: { type: Number, enum: [1, 2, 3], required: true },
  days: [DaySchema],
  taskSummaries: [TaskSchema],
  supervisorOverallComment: { type: String, default: '' },
  overallMark: { type: String, default: '' },
  isComplete: { type: Boolean, default: false },
  weekBrief: { type: String, default: '' },
  skillsLearned: [{ type: String }],
  toolsUsed: [{ type: String }],
  workingDays: { type: Number, default: 0 },
  productivityScore: { type: Number, default: 0 },
}, { timestamps: true });

WeekDataSchema.index({ userId: 1, weekNum: 1 }, { unique: true });

export default mongoose.models.WeekData || mongoose.model('WeekData', WeekDataSchema);
