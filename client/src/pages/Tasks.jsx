import { useEffect, useState } from 'react';
import { Plus, X, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import useTaskStore from '../store/taskStore';
import useAuthStore from '../store/authStore';
import api from '../services/api';

const priorityBadge = { high: 'badge-red', medium: 'badge-yellow', low: 'badge-green' };
const statusBadge = {
  not_started: 'badge-gray',
  in_progress: 'badge-blue',
  completed: 'badge-green',
  on_hold: 'badge-yellow',
};
const statusLabel = { not_started: 'Not Started', in_progress: 'In Progress', completed: 'Completed', on_hold: 'On Hold' };

const Tasks = () => {
  const { tasks, fetchTasks, createTask, updateTask, deleteTask, loading } = useTaskStore();
  const { user } = useAuthStore();
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    title: '', description: '', assignedTo: '', deadline: '', priority: 'medium', category: 'General',
  });

  useEffect(() => { fetchTasks(); }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/admin/employees').then(({ data }) => setEmployees(data)).catch(() => {});
    }
  }, []);

  const openCreate = () => {
    setEditTask(null);
    setForm({ title: '', description: '', assignedTo: '', deadline: '', priority: 'medium', category: 'General' });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo?._id || task.assignedTo,
      deadline: task.deadline ? task.deadline.split('T')[0] : '',
      priority: task.priority,
      category: task.category,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTask) {
        await updateTask(editTask._id, form);
        toast.success('Task updated!');
      } else {
        await createTask(form);
        toast.success('Task created!');
      }
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleUpdateProgress = async (task, progress) => {
    try {
      await updateTask(task._id, { progress });
      toast.success('Progress updated!');
    } catch {
      toast.error('Failed to update progress');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await deleteTask(id);
    toast.success('Task deleted');
  };

  const filtered = tasks.filter((t) => filter === 'all' || t.status === filter);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Tasks</h2>
          <p className="page-subtitle">{user?.role === 'admin' ? 'Manage and assign tasks' : 'Your assigned tasks'}</p>
        </div>
        {user?.role === 'admin' && (
          <button id="create-task-btn" className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> New Task
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'not_started', 'in_progress', 'completed', 'on_hold'].map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : statusLabel[f]}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-muted)', alignSelf: 'center' }}>
          {filtered.length} tasks
        </span>
      </div>

      {loading ? (
        <div className="empty-state"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Plus size={28} /></div>
          <p className="empty-title">No tasks here</p>
          <p className="empty-desc">{user?.role === 'admin' ? 'Create a task to get started.' : 'No tasks assigned yet.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((task) => (
            <div key={task._id} className={`task-card priority-${task.priority}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`badge ${statusBadge[task.status]}`}>{statusLabel[task.status]}</span>
                  <span className={`badge ${priorityBadge[task.priority]}`}>{task.priority}</span>
                  {task.category && <span className="badge badge-gray">{task.category}</span>}
                </div>
                <div className="flex gap-2">
                  {user?.role === 'admin' && (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(task)}><Pencil size={12} /></button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task._id)}><Trash2 size={12} /></button>
                    </>
                  )}
                </div>
              </div>

              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{task.title}</h3>
              {task.description && <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>{task.description}</p>}

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <span>Progress</span>
                    <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{task.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${task.progress === 100 ? 'green' : task.progress > 50 ? '' : 'yellow'}`}
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Intern progress slider */}
              {user?.role === 'intern' && task.status !== 'completed' && (
                <div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    defaultValue={task.progress}
                    onMouseUp={(e) => handleUpdateProgress(task, parseInt(e.target.value))}
                    onTouchEnd={(e) => handleUpdateProgress(task, parseInt(e.target.value))}
                    style={{ width: '100%', marginTop: 4 }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>0%</span><span>Drag to update progress</span><span>100%</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mt-2" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                <span>
                  {task.assignedTo?.name && <>Assigned to <strong style={{ color: 'var(--text-secondary)' }}>{task.assignedTo.name}</strong></>}
                </span>
                {task.deadline && (
                  <span style={{ color: new Date(task.deadline) < new Date() && task.status !== 'completed' ? 'var(--red)' : 'var(--text-muted)' }}>
                    Due {format(new Date(task.deadline), 'MMM d, yyyy')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{editTask ? 'Edit Task' : 'Create Task'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="label">Task Title *</label>
                <input className="input" placeholder="e.g. Build login page" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="label">Description</label>
                <textarea className="input" placeholder="Task details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="input-group">
                  <label className="label">Assign To *</label>
                  <select className="input" required value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                    <option value="">Select employee</option>
                    {employees.map((e) => (
                      <option key={e._id} value={e._id}>{e.name}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label className="label">Deadline</label>
                  <input type="date" className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                </div>
                <div className="input-group">
                  <label className="label">Priority</label>
                  <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="label">Category</label>
                  <input className="input" placeholder="e.g. Frontend" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editTask ? 'Update' : 'Create'} Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
