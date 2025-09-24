import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPoll: null,
  polls: [],
  results: {},
  timeRemaining: 60,
  isVoting: false,
  hasVoted: false,
  connectedUsers: [],
};

const pollSlice = createSlice({
  name: 'poll',
  initialState,
  reducers: {
    setCurrentPoll: (state, action) => {
      state.currentPoll = action.payload;
      state.hasVoted = false;
      state.timeRemaining = action.payload?.timeLimit || 60;
    },
    addPoll: (state, action) => {
      state.polls.push(action.payload);
    },
    updateResults: (state, action) => {
      state.results = action.payload;
    },
    setTimeRemaining: (state, action) => {
      state.timeRemaining = action.payload;
    },
    setVoting: (state, action) => {
      state.isVoting = action.payload;
    },
    setHasVoted: (state, action) => {
      state.hasVoted = action.payload;
    },
    updateConnectedUsers: (state, action) => {
      state.connectedUsers = action.payload;
    },
    clearPoll: (state) => {
      state.currentPoll = null;
      state.results = {};
      state.hasVoted = false;
      state.timeRemaining = 60;
    },
  },
});

export const {
  setCurrentPoll,
  addPoll,
  updateResults,
  setTimeRemaining,
  setVoting,
  setHasVoted,
  updateConnectedUsers,
  clearPoll,
} = pollSlice.actions;
export default pollSlice.reducer;
