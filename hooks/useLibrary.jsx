import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const HISTORY_LIMIT = 50;
const LibraryContext = createContext(null);

// A list of videos that survives an app restart.
const useStoredList = key => {
  const [list, setList] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key)
      // Keep anything added while the stored list was being read.
      .then(value => {
        const stored = value ? JSON.parse(value) : [];
        setList(current => [
          ...current,
          ...stored.filter(({id}) => !current.some(item => item.id === id)),
        ]);
      })
      .catch(() => {})
      .then(() => setIsLoaded(true));
  }, [key]);

  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem(key, JSON.stringify(list)).catch(() => {});
    }
  }, [key, list, isLoaded]);

  return [list, setList];
};

export const LibraryProvider = ({children}) => {
  const [favorites, setFavorites] = useStoredList('library:favorites');
  const [history, setHistory] = useStoredList('library:history');

  const toggleFavorite = useCallback(
    video =>
      setFavorites(list =>
        list.some(({id}) => id === video.id)
          ? list.filter(({id}) => id !== video.id)
          : [video, ...list],
      ),
    [setFavorites],
  );

  const addToHistory = useCallback(
    video =>
      setHistory(list =>
        [video, ...list.filter(({id}) => id !== video.id)].slice(
          0,
          HISTORY_LIMIT,
        ),
      ),
    [setHistory],
  );

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);

  const value = useMemo(
    () => ({favorites, history, toggleFavorite, addToHistory, clearHistory}),
    [favorites, history, toggleFavorite, addToHistory, clearHistory],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
};

export const useLibrary = () => useContext(LibraryContext);
