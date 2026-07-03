import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  column: { type: String, default: 'todo' },
  priority: { type: String, default: 'medium' },
  tags: [{ type: String }],
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  dueDate: { type: Date },
  checklist: [{
    text: { type: String, required: true },
    done: { type: Boolean, default: false }
  }],
  attachments: [{ type: String }],
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Task = mongoose.model('Task', TaskSchema);
export default Task;