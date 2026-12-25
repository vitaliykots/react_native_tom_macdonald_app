import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {YOUTUBE_API_KEY} from '@env';

import {parseFeed, parsePlaylistItems} from './youtube.parser';

const FEED_URL = 'https://www.youtube.com/feeds/videos.xml';
const API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';
const TIMEOUT = 15000;

const cacheKey = playlistId => `youtube:${playlistId}`;

// Without a key YouTube gives the 15 newest entries of a playlist;
// with YOUTUBE_API_KEY the whole playlist is available page by page.
const fetchPage = async (playlistId, pageToken) => {
  if (YOUTUBE_API_KEY) {
    const {data} = await axios.get(API_URL, {
      timeout: TIMEOUT,
      params: {
        part: 'snippet,contentDetails',
        maxResults: 50,
        playlistId,
        pageToken,
        key: YOUTUBE_API_KEY,
      },
    });
    return {
      videos: parsePlaylistItems(data),
      nextPageToken: data.nextPageToken ?? null,
    };
  }

  const {data} = await axios.get(FEED_URL, {
    timeout: TIMEOUT,
    params: {playlist_id: playlistId},
    responseType: 'text',
  });
  return {videos: parseFeed(data), nextPageToken: null};
};

export const youtubeService = {
  getVideos: async (playlistId, pageToken) => {
    try {
      const page = await fetchPage(playlistId, pageToken);
      if (!pageToken && page.videos.length) {
        AsyncStorage.setItem(
          cacheKey(playlistId),
          JSON.stringify(page.videos),
        ).catch(() => {});
      }
      return {...page, isCached: false};
    } catch (error) {
      const cached = pageToken
        ? null
        : await AsyncStorage.getItem(cacheKey(playlistId));
      if (!cached) {
        throw error;
      }
      return {videos: JSON.parse(cached), nextPageToken: null, isCached: true};
    }
  },
};
