import { create } from 'zustand';
import api from '../services/api';

const useAttendanceStore = create((set) => ({
  records: [],
  todayRecord: null,
  loading: false,

  fetchAttendance: async () => {
    set({ loading: true });
    try {
      const [allRes, todayRes] = await Promise.all([
        api.get('/attendance'),
        api.get('/attendance/today'),
      ]);
      set({ records: allRes.data, todayRecord: todayRes.data, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  checkIn: async () => {
    const { data } = await api.post('/attendance/checkin');
    set({ todayRecord: data });
    return data;
  },

  checkOut: async () => {
    const { data } = await api.post('/attendance/checkout');
    set((state) => ({
      todayRecord: data,
      records: state.records.map((r) => (r._id === data._id ? data : r)),
    }));
    return data;
  },
}));

export default useAttendanceStore;
