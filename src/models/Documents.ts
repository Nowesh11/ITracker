import mongoose, { Schema } from 'mongoose';

const PlanWeekSchema = new Schema({
  weekRange: { type: String, default: '' },
  tasks: { type: String, default: '' },
  department: { type: String, default: '' },
}, { _id: false });

const PlanOfTasksSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  weeks: [PlanWeekSchema],
}, { timestamps: true });

const FinalReportSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  abstract: { type: String, default: '' },
  acknowledgement: { type: String, default: '' },
  companyHistory: { type: String, default: '' },
  companyVision: { type: String, default: '' },
  companyMission: { type: String, default: '' },
  companyBusiness: { type: String, default: '' },
  companyClients: { type: String, default: '' },
  orgStructure: { type: String, default: '' },
  internRole: { type: String, default: '' },
  tasksAssigned: { type: String, default: '' },
  devicesUsed: { type: String, default: '' },
  problemsFaced: { type: String, default: '' },
  courseRelations: { type: String, default: '' },
  artifacts: { type: String, default: '' },
  skillsGained: { type: String, default: '' },
  initiatives: { type: String, default: '' },
  conclusion: { type: String, default: '' },
  suggestions: { type: String, default: '' },
  references: { type: String, default: '' },
}, { timestamps: true });

export const PlanOfTasks = mongoose.models.PlanOfTasks || mongoose.model('PlanOfTasks', PlanOfTasksSchema);
export const FinalReport = mongoose.models.FinalReport || mongoose.model('FinalReport', FinalReportSchema);
