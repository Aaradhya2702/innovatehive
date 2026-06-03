import { create } from 'zustand';
import api from '../services/api';

const useTaskStore = create((set) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/tasks');
      set({ tasks: data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message, loading: false });
    }
  },

  createTask: async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    set((state) => ({ tasks: [data, ...state.tasks] }));
    return data;
  },

  updateTask: async (id, updates) => {
    const { data } = await api.put(`/tasks/${id}`, updates);
    set((state) => ({
      tasks: state.tasks.map((t) => (t._id === id ? data : t)),
    }));
    return data;
  },

  deleteTask: async (id) => {
    await api.delete(`/tasks/${id}`);
    set((state) => ({ tasks: state.tasks.filter((t) => t._id !== id) }));
  },
}));

export default useTaskStore;
