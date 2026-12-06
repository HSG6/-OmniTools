import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

const MAX_HISTORY = 12;

export function useToolHistory() {
  const [history, setHistory] = useLocalStorage<string[]>('omnitools-history', []);

  const addToHistory = useCallback((toolId: string) => {
    setHistory((current) => [toolId, ...current.filter((id) => id !== toolId)].slice(0, MAX_HISTORY));
  }, [setHistory]);

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  return { history, addToHistory, clearHistory };
}
