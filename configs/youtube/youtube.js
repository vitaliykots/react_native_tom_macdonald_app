// Channel: https://www.youtube.com/@TomMacDonaldOfficial
const channelId = 'UCElGBUWDCa05jRzc2PfmGqQ';
const channelKey = channelId.slice(2);

// YouTube keeps an automatic playlist for every kind of upload of a channel.
const videoFeeds = [
  {key: 'latest', title: 'Latest', playlistId: `UULF${channelKey}`},
  {key: 'popular', title: 'Popular', playlistId: `UULP${channelKey}`},
  {key: 'shorts', title: 'Shorts', playlistId: `UUSH${channelKey}`},
];

const channelUrl = `https://www.youtube.com/channel/${channelId}`;

// The embedded player needs the app to identify itself with a page address.
const playerOrigin = 'https://com.react_native_cli_app';

export {channelUrl, playerOrigin, videoFeeds};
