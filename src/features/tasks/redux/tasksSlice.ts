import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TasksState {
  loading: boolean;
  filter: 'all' | 'completed' | 'active';
  selectedTaskId: string | null;
}

const initialState: TasksState = {
  loading: false,
  filter: 'all',
  selectedTaskId: null,
};

export const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setFilter: (state, action: PayloadAction<TasksState['filter']>) => {
      state.filter = action.payload;
    },
    setSelectedTask: (state, action: PayloadAction<string | null>) => {
      state.selectedTaskId = action.payload;
    },
  },
});

export const { setLoading, setFilter, setSelectedTask } = tasksSlice.actions;
export default tasksSlice.reducer;
