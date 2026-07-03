import React, { useState, useEffect } from 'react';
import { 
  X, 
  Trash2, 
  Paperclip, 
  Plus, 
  Calendar, 
  Tag, 
  CheckSquare, 
  Clock, 
  MessageSquare, 
  Users,
  UploadCloud
} from 'lucide-react';
import { useGetCommentsQuery, useAddCommentMutation, useUpdateTaskMutation, useDeleteTaskMutation } from '../features/tasksApi.js';
import { useGetProjectsQuery } from '../features/projectsApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { TAG_COLORS, PRIORITY_COLORS } from '../utils/constants.js';

export default function CardModal({ task, onClose, onRefreshTasks }) {
  const { user } = useAuth();
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const { data: comments = [], refetch: refetchComments } = useGetCommentsQuery(task._id, { skip: !task._id });
  const [addComment] = useAddCommentMutation();

  const { data: projects = [] } = useGetProjectsQuery();
  const currentProject = projects.find(p => p._id === task.project);
  const projectMembers = currentProject?.members || [];

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.substring(0, 10) : '');
  const [selectedTags, setSelectedTags] = useState(task.tags || []);
  const [assigneeIds, setAssigneeIds] = useState(task.assignees?.map(a => a._id) || []);
  const [subtaskText, setSubtaskText] = useState('');
  const [checklist, setChecklist] = useState(task.checklist || []);
  const [attachments, setAttachments] = useState(task.attachments || []);
  const [commentText, setCommentText] = useState('');
  const [activeTab, setActiveTab] = useState('details'); // details, activity, comments
  const [uploading, setUploading] = useState(false);

  const handleSave = async (updatedFields = {}) => {
    try {
      const patch = {
        id: task._id,
        title,
        description,
        priority,
        dueDate: dueDate || null,
        tags: selectedTags,
        assignees: assigneeIds,
        checklist,
        attachments,
        ...updatedFields
      };
      await updateTask(patch).unwrap();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTag = (tag) => {
    let nextTags;
    if (selectedTags.includes(tag)) {
      nextTags = selectedTags.filter(t => t !== tag);
    } else {
      nextTags = [...selectedTags, tag];
    }
    setSelectedTags(nextTags);
    handleSave({ tags: nextTags });
  };

  const handleToggleAssignee = (memberId) => {
    let nextAssignees;
    if (assigneeIds.includes(memberId)) {
      nextAssignees = assigneeIds.filter(id => id !== memberId);
    } else {
      nextAssignees = [...assigneeIds, memberId];
    }
    setAssigneeIds(nextAssignees);
    handleSave({ assignees: nextAssignees });
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!subtaskText.trim()) return;
    const newItem = { text: subtaskText.trim(), done: false };
    const nextChecklist = [...checklist, newItem];
    setChecklist(nextChecklist);
    setSubtaskText('');
    handleSave({ checklist: nextChecklist });
  };

  const handleToggleSubtask = (index) => {
    const nextChecklist = checklist.map((item, i) => 
      i === index ? { ...item, done: !item.done } : item
    );
    setChecklist(nextChecklist);
    handleSave({ checklist: nextChecklist });
  };

  const handleDeleteSubtask = (index) => {
    const nextChecklist = checklist.filter((_, i) => i !== index);
    setChecklist(nextChecklist);
    handleSave({ checklist: nextChecklist });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data?.url) {
        const nextAttachments = [...attachments, data.url];
        setAttachments(nextAttachments);
        await handleSave({ attachments: nextAttachments });
      } else {
        alert('Upload failed: ' + (data?.message || 'Server error'));
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleAddCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await addComment({ taskId: task._id, text: commentText }).unwrap();
      setCommentText('');
      refetchComments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(task._id).unwrap();
        onClose();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const totalSubtasks = checklist.length;
  const completedSubtasks = checklist.filter(item => item.done).length;
  const progressPct = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <div id="card-modal-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 select-none overflow-y-auto">
      <div id="card-modal-container" className="bg-white border border-gray-100 rounded-2xl w-full max-w-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-[#534AB7] bg-[#534AB7]/10 px-2 py-0.5 rounded">
              {task.column} Column
            </span>
            <span className="text-xs text-gray-400">#{(task._id || '').substring(0, 6)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              id="btn-delete-task"
              onClick={handleDeleteTask}
              title="Delete Task"
              className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Trash2 size={16} />
            </button>
            <button 
              id="btn-close-modal"
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
          
          <div className="md:col-span-2 space-y-4">
            <div>
              <input
                id="modal-task-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => handleSave()}
                className="w-full text-base font-bold text-gray-900 border-b border-transparent hover:border-gray-200 focus:border-[#534AB7] focus:outline-none py-1 transition-colors capitalize"
                placeholder="Task Title"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Description
              </label>
              <textarea
                id="modal-task-desc-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleSave()}
                rows={3}
                className="w-full text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-[#534AB7] focus:bg-white resize-none"
                placeholder="Give a brief description..."
              />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <CheckSquare size={12} className="text-gray-400" />
                  Checklist
                </span>
                <span className="text-[10px] font-bold text-gray-500">
                  {completedSubtasks}/{totalSubtasks} ({progressPct}%)
                </span>
              </div>

              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#534AB7] transition-all duration-300 rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {checklist.map((item, index) => (
                  <div key={index} className="flex items-center justify-between gap-2 p-2 hover:bg-gray-50 rounded-lg group text-xs text-gray-700">
                    <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => handleToggleSubtask(index)}
                        className="rounded border-gray-300 text-[#534AB7] focus:ring-[#534AB7] h-4 w-4"
                      />
                      <span className={`truncate ${item.done ? 'line-through text-gray-400' : ''}`}>
                        {item.text}
                      </span>
                    </label>
                    <button 
                      onClick={() => handleDeleteSubtask(index)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 rounded"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddSubtask} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add a subtask..."
                  value={subtaskText}
                  onChange={(e) => setSubtaskText(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#534AB7]"
                />
                <button
                  type="submit"
                  className="px-3 bg-gray-100 hover:bg-[#534AB7] hover:text-white text-gray-500 rounded-lg transition-colors p-1.5"
                >
                  <Plus size={14} />
                </button>
              </form>
            </div>

            <div className="space-y-2 pt-2">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <Paperclip size={12} />
                Attachments ({attachments.length})
              </span>
              
              <div className="grid grid-cols-2 gap-2">
                {attachments.map((url, i) => (
                  <a 
                    key={i} 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 border border-gray-100 rounded-lg text-xs hover:bg-gray-50 truncate"
                  >
                    <Paperclip size={12} className="text-gray-400 shrink-0" />
                    <span className="text-[#534AB7] font-medium truncate flex-1 block">
                      Attachment {i + 1}
                    </span>
                  </a>
                ))}

                <label className="flex items-center justify-center gap-2 p-2 border-2 border-dashed border-gray-100 rounded-lg text-xs hover:bg-gray-50 cursor-pointer text-gray-500">
                  <UploadCloud size={14} />
                  <span>{uploading ? 'Processing...' : 'Upload File'}</span>
                  <input 
                    type="file" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-4 border-l border-gray-100 pl-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Priority
              </span>
              <div className="grid grid-cols-3 gap-1 bg-gray-50 p-0.5 rounded-lg border border-gray-100">
                {['low', 'medium', 'high'].map((p) => {
                  const isSelected = priority === p;
                  return (
                    <button
                      key={p}
                      onClick={() => {
                        setPriority(p);
                        handleSave({ priority: p });
                      }}
                      className={`py-1 text-[10px] font-bold rounded-md capitalize transition-all ${
                        isSelected 
                          ? 'bg-white text-gray-900 shadow-3xs' 
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Due Date
              </span>
              <div className="flex items-center gap-2 border border-blue-50/50 bg-gray-50 rounded-lg p-2 text-xs text-gray-800">
                <Calendar size={13} className="text-gray-400" />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    handleSave({ dueDate: e.target.value });
                  }}
                  className="bg-transparent border-none focus:outline-none w-full cursor-pointer text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Assign Members
              </span>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {projectMembers.map((member) => {
                  const isAssigned = assigneeIds.includes(member._id);
                  return (
                    <button
                      key={member._id}
                      onClick={() => handleToggleAssignee(member._id)}
                      className={`flex items-center justify-between w-full p-1.5 rounded-lg text-left text-xs transition-colors ${
                        isAssigned ? 'bg-[#534AB7]/5 text-[#534AB7]' : 'hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img 
                          src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name || '')}&background=534AB7&color=fff&bold=true`}
                          alt={member.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="truncate max-w-[100px]">{member.name}</span>
                      </div>
                      <span className="text-[10px] font-semibold">
                        {isAssigned ? 'Assigned' : 'Assign'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                Tags Selection
              </span>
              <div className="flex flex-wrap gap-1">
                {Object.keys(TAG_COLORS).map((tag) => {
                  const col = TAG_COLORS[tag];
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => handleToggleTag(tag)}
                      className="text-[9px] font-bold px-2 py-1 rounded transition-transform duration-100 hover:scale-105"
                      style={{ 
                        backgroundColor: isSelected ? col.bg : '#F3F4F6', 
                        color: isSelected ? col.text : '#999',
                        border: isSelected ? `1.5px solid ${col.text}` : '1.5px solid transparent'
                      }}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 bg-gray-50/20 px-5 flex items-center justify-between select-none">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('details')}
              className={`py-3 text-[11px] font-bold border-b-2 transition-all ${
                activeTab === 'details' ? 'border-[#534AB7] text-[#534AB7]' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Task Activity
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`py-3 text-[11px] font-bold border-b-2 transition-all flex items-center gap-1.5 ${
                activeTab === 'comments' ? 'border-[#534AB7] text-[#534AB7]' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              Comments ({comments.length})
            </button>
          </div>
        </div>

        <div className="p-5 bg-gray-50 border-t border-gray-100 max-h-48 overflow-y-auto">
          {activeTab === 'details' && (
            <div className="space-y-2.5 text-xs">
              <div className="flex gap-2.5 items-start">
                <span className="p-1 rounded-full bg-[#534AB7]/10 text-[#534AB7] mt-0.5">
                  <Clock size={11} />
                </span>
                <div>
                  <div className="text-gray-800">
                    <span className="font-semibold text-gray-900">Task initialization complete.</span> Created inside standard workspace.
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {new Date(task.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comments' && (
            <div className="space-y-4">
              <form onSubmit={handleAddCommentSubmit} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-gray-100 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#534AB7]"
                />
                <button
                  type="submit"
                  className="bg-[#534AB7] text-white text-xs px-3 py-1.5 rounded-lg hover:bg-opacity-90 font-medium shrink-0"
                >
                  Send
                </button>
              </form>

              <div className="space-y-3">
                {comments.map((comm) => (
                  <div key={comm._id} className="flex gap-2.5 items-start">
                    <img 
                      src={comm.author?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comm.author?.name || '')}&background=534AB7&color=fff&bold=true`}
                      alt={comm.author?.name}
                      className="w-5 h-5 rounded-full object-cover shrink-0 mt-0.5"
                    />
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[10px] font-bold text-gray-850">{comm.author?.name}</span>
                        <span className="text-[9px] text-gray-400">
                          {new Date(comm.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-750 mt-0.5 leading-normal bg-white p-2 border border-gray-100 rounded-xl max-w-[400px]">
                        {comm.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
