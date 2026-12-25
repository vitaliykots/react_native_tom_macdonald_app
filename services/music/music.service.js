import axios from 'axios';

import {artist, urls} from '../../configs';

const PAGE_SIZE = 30;

// Wikipedia refuses clients that do not name themselves.
const headers = {'User-Agent': 'TomMacDonaldApp/2.0 (Android)'};

const get = (url, params) =>
  axios.get(url, {params, headers, timeout: 15000}).then(({data}) => data);

const artwork = (item, size) =>
  item.artworkUrl100?.replace('100x100', `${size}x${size}`);

const toSong = item => ({
  id: item.trackId,
  title: item.trackName,
  artist: item.artistName,
  album: item.collectionName,
  thumbnail: artwork(item, 200),
  image: artwork(item, 600),
  releaseDate: item.releaseDate,
  url: item.trackViewUrl,
});

const toAlbum = item => ({
  id: item.collectionId,
  name: item.collectionName,
  artist: item.artistName,
  thumbnail: artwork(item, 300),
  image: artwork(item, 600),
  releaseDate: item.releaseDate,
  url: item.collectionViewUrl,
});

const songsOf = data =>
  data.results.filter(({kind}) => kind === 'song').map(toSong);
const albumsOf = data =>
  data.results
    .filter(({wrapperType}) => wrapperType === 'collection')
    .map(toAlbum);

// The catalog is loaded once per app start; a failed load is tried again.
const once = load => {
  let promise = null;
  return () => {
    promise =
      promise ??
      load().catch(error => {
        promise = null;
        throw error;
      });
    return promise;
  };
};

const getCatalog = once(() =>
  get(urls.lookup, {id: artist.id, entity: 'song', limit: 200}).then(songsOf),
);

const getAlbums = once(() =>
  get(urls.lookup, {id: artist.id, entity: 'album', limit: 200}).then(data =>
    albumsOf(data).sort((a, b) => (a.releaseDate < b.releaseDate ? 1 : -1)),
  ),
);

// There are other artists called exactly "Tom MacDonald".
const isByArtist = ({artistId, artistName = ''}) =>
  artistId === artist.id ||
  (artistName !== artist.name && artistName.includes(artist.name));

const withoutGuests = title =>
  title.replace(/\s*[([](feat|ft|with)\b.*?[)\]]/gi, '').trim();

export const musicService = {
  getAlbums,

  getSongs: page =>
    getCatalog().then(songs =>
      songs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    ),

  searchSongs: name =>
    get(urls.search, {
      term: `${artist.name} ${name}`,
      entity: 'song',
      limit: 100,
    }).then(data => songsOf({results: data.results.filter(isByArtist)})),

  getAlbum: id =>
    get(urls.lookup, {id, entity: 'song', limit: 200}).then(data => ({
      album: albumsOf(data)[0],
      songs: songsOf(data),
    })),

  getSong: id => get(urls.lookup, {id}).then(data => songsOf(data)[0]),

  getMoreSongs: id =>
    getCatalog().then(songs =>
      songs
        .filter(song => song.id !== id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 10),
    ),

  // Resolves to null when nobody has added the lyrics yet.
  getLyrics: song =>
    get(urls.lyrics, {
      artist_name: artist.name,
      track_name: withoutGuests(song.title),
    }).then(
      results =>
        results.find(({plainLyrics}) => plainLyrics)?.plainLyrics ?? null,
    ),

  getBiography: () =>
    get(urls.wiki, {
      action: 'query',
      format: 'json',
      formatversion: 2,
      prop: 'extracts',
      exintro: 1,
      explaintext: 1,
      titles: artist.wikiTitle,
    }).then(data => data.query.pages[0].extract),
};
