import { useLocalStorage } from './useLocalStorage';

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage<string[]>('omnitools-favorites', []);

  const toggleFavorite = (toolId: string) => {
    setFavorites((current) =>
      current.includes(toolId) ? current.filter((id) => id !== toolId) : [...current, toolId],
    );
  };

  return { favorites, toggleFavorite };
}
