'use client';

import { createContext, useContext, useState } from 'react';

const FlowContext = createContext();

export function FlowProvider({ children, initialFlow = 'work' }) {
  const [activeFlow, setActiveFlow] = useState(initialFlow);

  const openWorkFlow = () => setActiveFlow('work');
  const openLifeFlow = () => setActiveFlow('life');
  const toggleFlow = () => setActiveFlow((prev) => (prev === 'work' ? 'life' : 'work'));

  return (
    <FlowContext.Provider value={{ activeFlow, setActiveFlow, openWorkFlow, openLifeFlow, toggleFlow }}>
      {children}
    </FlowContext.Provider>
  );
}

export function useFlow() {
  const context = useContext(FlowContext);
  if (!context) {
    return {
      activeFlow: 'work',
      setActiveFlow: () => {},
      openWorkFlow: () => {},
      openLifeFlow: () => {},
      toggleFlow: () => {},
    };
  }
  return context;
}
