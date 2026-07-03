import asyncHandler from 'express-async-handler';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

export const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [
      { owner: req.user._id },
      { members: req.user._id }
    ]
  }).populate('owner').populate('members');

  res.json(projects);
});

export const createProject = asyncHandler(async (req, res) => {
  const { name, description, color, deadline } = req.body;

  if (!name) {
    res.status(400);
    throw new Error('Project name is required');
  }

  const project = await Project.create({
    name,
    description,
    color: color || '#534AB7',
    owner: req.user._id,
    members: [req.user._id],
    deadline
  });

  const populated = await Project.findById(project._id)
    .populate('owner')
    .populate('members');

  res.status(201).json(populated);
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner')
    .populate('members');

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const isOwner = project.owner._id.toString() === req.user._id.toString();
  const isMember = project.members.some(
    (m) => m._id.toString() === req.user._id.toString()
  );

  if (!isOwner && !isMember) {
    res.status(403);
    throw new Error('Not authorized to access this project');
  }

  res.json(project);
});

export const updateProject = asyncHandler(async (req, res) => {
  const { name, description, color, deadline } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only the project owner can update project settings');
  }

  const updated = await Project.findByIdAndUpdate(
    req.params.id,
    { name, description, color, deadline },
    { new: true }
  ).populate('owner').populate('members');

  res.json(updated);
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only the project owner can delete this project');
  }

  await Project.findByIdAndDelete(req.params.id);
  res.json({ message: 'Project deleted successfully' });
});

export const inviteMember = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only the project owner can invite members');
  }

  const userToInvite = await User.findOne({ email });
  if (!userToInvite) {
    res.status(404);
    throw new Error('User not found. Please verify they are registered.');
  }

  const alreadyMember = project.members.some(
    (m) => m.toString() === userToInvite._id.toString()
  );
  if (alreadyMember) {
    res.status(400);
    throw new Error('User is already a member of this project');
  }

  const alreadyInvited = project.pendingInvites?.some(
    (m) => m.toString() === userToInvite._id.toString()
  );
  if (alreadyInvited) {
    res.status(400);
    throw new Error('User already has a pending invite for this project');
  }

  await Project.findByIdAndUpdate(req.params.id, {
    $push: { pendingInvites: userToInvite._id }
  });

  await Notification.create({
    user: userToInvite._id,
    message: `${req.user.name} invited you to join "${project.name}"`,
    type: 'invite',
    read: false,
    projectId: project._id,
    link: `/projects/${project._id}`
  });

  const io = req.app.get('socketio');
  if (io) {
    io.to(`user:${userToInvite._id}`).emit('notification:received', {
      type: 'invite',
      message: `${req.user.name} invited you to join "${project.name}"`,
      projectId: project._id,
      projectName: project.name,
    });
  }

  res.json({ message: `Invite sent to ${email}` });
});

export const acceptInvite = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const isPending = project.pendingInvites?.some(
    (m) => m.toString() === req.user._id.toString()
  );
  if (!isPending) {
    res.status(403);
    throw new Error('No pending invite found for this project');
  }

  await Project.findByIdAndUpdate(req.params.id, {
    $pull: { pendingInvites: req.user._id },
    $push: { members: req.user._id }
  });

  await Notification.findOneAndUpdate(
    { user: req.user._id, projectId: project._id, type: 'invite' },
    { read: true }
  );

  const populated = await Project.findById(req.params.id)
    .populate('owner')
    .populate('members');

  res.json(populated);
});

export const declineInvite = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  await Project.findByIdAndUpdate(req.params.id, {
    $pull: { pendingInvites: req.user._id }
  });

  await Notification.findOneAndUpdate(
    { user: req.user._id, projectId: project._id, type: 'invite' },
    { read: true }
  );

  res.json({ message: 'Invite declined' });
});