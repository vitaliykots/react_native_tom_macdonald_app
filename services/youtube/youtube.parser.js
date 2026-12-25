const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'"};

const decode = text =>
  text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, code) => {
    if (code[0] !== '#') {
      return entities[code] ?? match;
    }
    const isHex = code[1].toLowerCase() === 'x';
    return String.fromCodePoint(
      parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10),
    );
  });

export const thumbnailUrl = videoId =>
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

// Reads the public RSS feed of a YouTube playlist.
export const parseFeed = xml =>
  (xml.match(/<entry>[\s\S]*?<\/entry>/g) || [])
    .map(entry => {
      const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
      return {
        id,
        title: decode(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
        publishedAt: entry.match(/<published>(.*?)<\/published>/)?.[1] ?? null,
        views: Number(entry.match(/views="(\d+)"/)?.[1] ?? 0),
        thumbnail: thumbnailUrl(id),
      };
    })
    .filter(video => video.id);

// Reads a playlistItems response of the YouTube Data API.
export const parsePlaylistItems = data =>
  (data.items || [])
    .filter(item => item.contentDetails?.videoPublishedAt)
    .map(item => ({
      id: item.contentDetails.videoId,
      title: item.snippet.title,
      publishedAt: item.contentDetails.videoPublishedAt,
      views: 0,
      thumbnail: thumbnailUrl(item.contentDetails.videoId),
    }));

export const formatViews = views => {
  if (views >= 1e6) {
    return `${(views / 1e6).toFixed(1)}M views`;
  }
  return views >= 1e3 ? `${Math.floor(views / 1e3)}K views` : `${views} views`;
};
