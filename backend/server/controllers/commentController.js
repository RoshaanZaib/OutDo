import asyncHandler from 'express-async-handler';
import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

export const getComments = asyncHandler(async (req, res) => {
  const { taskId } = req.params;

  const comments = await Comment.find({ task: taskId }).populate('author');
  res.json(comments);
});

export const addComment = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { text } = req.body;

  if (!text) {
    res.status(400);
    throw new Error('Comment text is required');
  }

  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  const comment = await Comment.create({
    task: taskId,
    author: req.user._id,
    text
  });

  const populated = await Comment.findById(comment._id);
  const populatedComment = await populated.populate('author');

  const assignees = task.assignees || [];
  for (const userId of assignees) {
    if (userId !== req.user._id) {
      await Notification.create({
        user: userId,
        message: `${req.user.name} commented on "${task.title}": "${text.substring(0, 30)}${text.length > 30 ? '...' : ''}"`,
        type: 'comment',
        read: false,
        link: `/projects/${task.project}`
      });
    }
  }

  const io = req.app.get('socketio');
  if (io) {
    io.to(`project:${task.project}`).emit('comment:added', populatedComment);
  }

  res.status(201).json(populatedComment);
});
