/**
 * @format
 */

import 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import renderer, {act} from 'react-test-renderer';

import App from '../App';
import {VideoCard, YouTubePlayer} from '../components';
import {
  formatViews,
  musicService,
  parseFeed,
  parsePlaylistItems,
  youtubeService,
} from '../services';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('react-native-system-navigation-bar', () => ({
  setNavigationColor: () => Promise.resolve(),
}));
jest.mock('react-native-webview', () => ({WebView: 'WebView'}));
jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');
jest.mock('react-native-vector-icons/Fontisto', () => 'Icon');
jest.mock('react-native-vector-icons/SimpleLineIcons', () => 'Icon');
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  ...require('react-native-safe-area-context/jest/mock').default,
}));

const entry = (id, title) => `<entry><yt:videoId>${id}</yt:videoId>
  <title>${title}</title><published>2026-01-02T03:04:05+00:00</published>
  <media:statistics views="4547922"/></entry>`;
const feed = `<feed><title>Tom MacDonald</title>
  ${entry('5kOroTqwFKA', '&quot;Go&quot; - Tom &amp; Nova &#x1F525;')}
  ${entry('TK8ALP40C9k', 'Second')}</feed>`;

const flush = () => act(() => new Promise(resolve => setImmediate(resolve)));
const textOf = tree => JSON.stringify(tree.toJSON());
const press = async (tree, title) => {
  const target = tree.root
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        node.findAll(({props}) => props.children === title).length > 0,
    )
    .pop();
  await act(async () => target.props.onPress());
  await flush();
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.restoreAllMocks();
});

describe('YouTube data', () => {
  it('reads the channel feed', () => {
    const videos = parseFeed(feed);
    expect(videos).toHaveLength(2);
    expect(videos[0]).toEqual({
      id: '5kOroTqwFKA',
      title: '"Go" - Tom & Nova 🔥',
      publishedAt: '2026-01-02T03:04:05+00:00',
      views: 4547922,
      thumbnail: 'https://i.ytimg.com/vi/5kOroTqwFKA/hqdefault.jpg',
    });
  });

  it('skips unavailable videos of the Data API', () => {
    const items = [
      {snippet: {title: 'Private video'}, contentDetails: {videoId: 'x'}},
      {
        snippet: {title: 'Ok'},
        contentDetails: {videoId: 'TK8ALP40C9k', videoPublishedAt: '2026'},
      },
    ];
    expect(parsePlaylistItems({items}).map(({title}) => title)).toEqual(['Ok']);
  });

  it('formats views', () => {
    expect(formatViews(4547922)).toBe('4.5M views');
    expect(formatViews(200024)).toBe('200K views');
    expect(formatViews(12)).toBe('12 views');
  });

  it('falls back to the saved list without a connection', async () => {
    const get = jest.spyOn(axios, 'get').mockResolvedValueOnce({data: feed});
    await youtubeService.getVideos('list');
    get.mockRejectedValue(new Error('offline'));

    const page = await youtubeService.getVideos('list');
    expect(page.isCached).toBe(true);
    expect(page.videos).toHaveLength(2);
    await expect(youtubeService.getVideos('other')).rejects.toThrow('offline');
  });
});

describe('Music data', () => {
  const song = (trackId, artistId, artistName) => ({
    kind: 'song',
    wrapperType: 'track',
    trackId,
    artistId,
    artistName,
    trackName: 'Song',
    artworkUrl100: 'https://a/100x100bb.jpg',
  });

  it('keeps guest songs and drops namesakes', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({
      data: {
        results: [
          song(1, 76531581, 'Tom MacDonald'),
          song(2, 5, 'Dax & Tom MacDonald'),
          song(3, 1778982274, 'Tom MacDonald'),
        ],
      },
    });
    const songs = await musicService.searchSongs('song');
    expect(songs.map(({id}) => id)).toEqual([1, 2]);
    expect(songs[0].image).toBe('https://a/600x600bb.jpg');
  });

  it('looks for lyrics without the guest names', async () => {
    const get = jest.spyOn(axios, 'get').mockResolvedValue({data: []});
    const lyrics = await musicService.getLyrics({
      title: 'FACTS (feat. Ben Shapiro)',
    });
    expect(lyrics).toBeNull();
    expect(get.mock.calls[0][1].params.track_name).toBe('FACTS');
  });
});

describe('App', () => {
  it('plays channel videos and keeps favorites and history', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({data: feed});
    let tree;
    await act(async () => {
      tree = renderer.create(<App />);
    });
    await flush();

    const player = tree.root.findByType(YouTubePlayer);
    const first = player.props.videoId;
    await act(async () => player.props.onPlay());
    await act(async () => player.props.onEnd());
    expect(tree.root.findByType(YouTubePlayer).props.videoId).not.toBe(first);

    await press(tree, 'Videos');
    expect(tree.root.findAllByType(VideoCard)).toHaveLength(2);

    const heart = tree.root.findAll(
      ({props}) =>
        props.accessibilityLabel === 'Add to favorites' && props.onPress,
    )[0];
    await act(async () => heart.props.onPress());
    await press(tree, 'Favorites');
    expect(tree.root.findAllByType(VideoCard)).toHaveLength(1);

    await press(tree, 'History');
    const [watched] = tree.root.findAllByType(VideoCard);
    expect(watched.props.video.id).toBe(first);
    const stored = JSON.parse(await AsyncStorage.getItem('library:favorites'));
    expect(stored).toHaveLength(1);
    await act(async () => tree.unmount());
  });

  it('offers to try again when the channel cannot be loaded', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue(new Error('offline'));
    let tree;
    await act(async () => {
      tree = renderer.create(<App />);
    });
    await flush();
    expect(textOf(tree)).toContain('Could not load the videos');
    await act(async () => tree.unmount());
  });
});
