import {useCallback, useEffect, useRef, useState} from 'react';

import {youtubeService} from '../services';

const initialState = {
  videos: [],
  nextPageToken: null,
  isCached: false,
  isLoading: true,
  error: null,
};

export const useVideos = playlistId => {
  const [state, setState] = useState(initialState);
  // Answers that belong to an older request are ignored.
  const requestId = useRef(0);
  const isLoadingMore = useRef(false);

  const cancel = useCallback(() => {
    requestId.current++;
  }, []);

  const reload = useCallback(() => {
    const current = ++requestId.current;
    isLoadingMore.current = false;
    setState(prev => ({...prev, isLoading: true, error: null}));

    youtubeService
      .getVideos(playlistId)
      .then(page => ({...page, error: null}))
      .catch(error => ({error}))
      .then(result => {
        if (current === requestId.current) {
          setState(prev => ({...prev, ...result, isLoading: false}));
        }
      });
  }, [playlistId]);

  useEffect(() => {
    setState(initialState);
    reload();
    return cancel;
  }, [reload, cancel]);

  const loadMore = () => {
    if (!state.nextPageToken || isLoadingMore.current) {
      return;
    }
    const current = requestId.current;
    isLoadingMore.current = true;

    youtubeService
      .getVideos(playlistId, state.nextPageToken)
      .then(page => {
        if (current === requestId.current) {
          setState(prev => ({
            ...prev,
            videos: [...prev.videos, ...page.videos],
            nextPageToken: page.nextPageToken,
          }));
        }
      })
      .catch(() => {})
      .then(() => {
        if (current === requestId.current) {
          isLoadingMore.current = false;
        }
      });
  };

  return {...state, reload, loadMore};
};
