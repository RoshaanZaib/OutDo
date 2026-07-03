import asyncHandler from 'express-async-handler';
import Task from '../models/Task.js';
import Project from '../models/Project.js';

export const getAllMyTasks = asyncHandler(async (req, res) => {
  const userProjects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }]
  });

  const projectIds = userProjects.map(p => p._id);

  const tasks = await Task.find({ project: { $in: projectIds } })
    .populate('assignees')
    .populate('project');

  res.json(tasks);
});

export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ project: req.query.projectId })
    .populate('assignees');

  res.json(tasks);
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, assignees, dueDate, project } = req.body;

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    assignees,
    dueDate,
    project,
  });

  res.status(201).json(task);
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignees')
    .populate('project');

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  res.json(task);
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  res.json(updatedTask);
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  await task.deleteOne();
  res.json({ message: 'Task removed' });
});

export const moveTask = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  task.status = status;
  await task.save();

  res.json(task);
});