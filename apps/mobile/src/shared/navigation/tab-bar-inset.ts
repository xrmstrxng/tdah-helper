import { createContext, useContext } from 'react';

/** Height of the phone tab bar, which floats over the tabs so they scroll behind its blur. */
export const TabBarInsetContext = createContext(0);

/** Room to leave at the end of a tab's scroll view so its last row clears the tab bar. */
export function useTabBarInset(): number {
  return useContext(TabBarInsetContext);
}
