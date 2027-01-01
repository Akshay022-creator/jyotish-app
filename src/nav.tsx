import React, { createContext, useContext } from 'react';

export type Route =
  | 'home'
  | 'kundli'
  | 'milan'
  | 'panchang'
  | 'numerology'
  | 'palm'
  | 'face'
  | 'ask'
  | 'premium'
  | 'settings';

export type Nav = { go: (r: Route) => void; back: () => void };

export const NavContext = createContext<Nav>({ go: () => {}, back: () => {} });

export function useNav(): Nav {
  return useContext(NavContext);
}
