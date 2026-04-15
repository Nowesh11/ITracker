import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string; email: string; password: string;
  matric: string; degree: string; specialisation: string;
  facultySupervisor: string; company: string;
  supervisorName: string; supervisorDesignation: string; supervisorDept: string;
  trainStart: string; trainEnd: string;
  semester: string; session: string; geminiApiKey: string;
  comparePassword(plain: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  matric: { type: String, default: '' },
  degree: { type: String, default: 'Bachelor of Computer Science' },
  specialisation: { type: String, default: 'Software Engineering' },
  facultySupervisor: { type: String, default: '' },
  company: { type: String, default: '' },
  supervisorName: { type: String, default: '' },
  supervisorDesignation: { type: String, default: '' },
  supervisorDept: { type: String, default: '' },
  trainStart: { type: String, default: '' },
  trainEnd: { type: String, default: '' },
  semester: { type: String, default: 'Semester 1' },
  session: { type: String, default: 'Session 2024/2025' },
  geminiApiKey: { type: String, default: '' },
}, { timestamps: true });

UserSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
UserSchema.methods.comparePassword = function (plain: string) {
  return bcrypt.compare(plain, this.password);
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
