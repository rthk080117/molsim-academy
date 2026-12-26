import React, { createContext, useContext } from 'react';
import { PageId } from '../types';

interface NavigationContextValue {
  navigate: (page: PageId) => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  navigate: () => {},
});

export const NavigationProvider: React.FC<{
  onNavigate: (page: PageId) => void;
  children: React.ReactNode;
}> = ({ onNavigate, children }) => (
  <NavigationContext.Provider value={{ navigate: onNavigate }}>
    {children}
  </NavigationContext.Provider>
);

export const useAppNavigation = () => useContext(NavigationContext);
