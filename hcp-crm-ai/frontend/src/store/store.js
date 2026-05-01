

import { configureStore, createSlice } from '@reduxjs/toolkit';

/**
 * Initial state precisely aligned with the Form Panel 
 * and the AI Agent's JSON extraction logic.
 */
const initialState = {
  hcpName: '',
  interactionType: 'Meeting', 
  date: '',                   // Initialized empty to allow AI to fill it
  time: '',                   // Initialized empty to allow AI to fill it
  attendees: '',
  topics: '',                 // Discussion Summary
  sentiment: 'Neutral',       // Positive, Neutral, Negative
  materials: '',              // Materials Shared
  outcomes: '',               // Outcomes / Next Steps
};

const interactionSlice = createSlice({
  name: 'interaction',
  initialState,
  reducers: {
    /**
     * updateFields: Merges data from the AI Agent.
     * The use of { ...state, ...action.payload } ensures that if 
     * the AI only sends "time", the "hcpName" stays preserved.
     */
    updateFields: (state, action) => {
      // Logic: Take existing state and overwrite only what is in the payload
      return { 
        ...state, 
        ...action.payload 
      };
    },

    /**
     * resetForm: Resets the UI back to the beginning.
     */
    resetForm: () => {
      return initialState;
    },

    /**
     * setField: Individual field updates for manual corrections.
     * Usage: dispatch(setField({ field: 'time', value: '4:00 PM' }))
     */
    setField: (state, action) => {
      const { field, value } = action.payload;
      if (field in state) {
        state[field] = value;
      }
    }
  },
});

export const { updateFields, resetForm, setField } = interactionSlice.actions;

export const store = configureStore({
  reducer: {
    interaction: interactionSlice.reducer,
  },
});

export default store;