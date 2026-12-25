import {playerOrigin} from '../../configs';

// A page with the official YouTube IFrame player.
export const playerHtml = (videoId, autoplay) => `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style>html,body,#player{margin:0;width:100%;height:100%;background:#000;overflow:hidden;border:0}</style>
</head>
<body>
<div id="player"></div>
<script>
var send = function (type, value) {
  window.ReactNativeWebView.postMessage(JSON.stringify({type: type, value: value}));
};
function onYouTubeIframeAPIReady() {
  new YT.Player('player', {
    videoId: ${JSON.stringify(videoId)},
    playerVars: {
      autoplay: ${autoplay ? 1 : 0},
      playsinline: 1,
      rel: 0,
      origin: ${JSON.stringify(playerOrigin)}
    },
    events: {
      onReady: function () { send('ready'); },
      onStateChange: function (e) {
        if (e.data === YT.PlayerState.PLAYING) send('playing');
        if (e.data === YT.PlayerState.ENDED) send('ended');
      },
      onError: function (e) { send('error', e.data); }
    }
  });
}
</script>
<script src="https://www.youtube.com/iframe_api" onerror="send('offline')"></script>
</body>
</html>`;
