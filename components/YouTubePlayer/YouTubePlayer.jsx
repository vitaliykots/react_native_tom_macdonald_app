import {useIsFocused} from '@react-navigation/native';
import {useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {WebView} from 'react-native-webview';

import {playerOrigin} from '../../configs';
import {ErrorView} from '../ErrorView';
import {playerHtml} from './playerHtml';

export const YouTubePlayer = ({videoId, autoplay = true, onPlay, onEnd}) => {
  const {width, height} = useWindowDimensions();
  // Leaving the screen removes the player, so nothing keeps playing behind.
  const isFocused = useIsFocused();
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => setError(null), [videoId]);

  const source = useMemo(
    () => ({html: playerHtml(videoId, autoplay), baseUrl: playerOrigin}),
    [videoId, autoplay],
  );

  const onMessage = ({nativeEvent}) => {
    const {type} = JSON.parse(nativeEvent.data);
    if (type === 'playing') {
      onPlay?.();
    } else if (type === 'ended') {
      onEnd?.();
    } else if (type === 'error' || type === 'offline') {
      setError(type);
    }
  };

  // Links inside the player open in the YouTube app or the browser.
  const onNavigate = ({url, isTopFrame}) => {
    if (
      isTopFrame === false ||
      url.startsWith(playerOrigin) ||
      url.startsWith('about:')
    ) {
      return true;
    }
    Linking.openURL(url).catch(() => {});
    return false;
  };

  const size = {width, height: Math.min((width * 9) / 16, height * 0.8)};

  if (error) {
    return (
      <View style={[styles.container, size]}>
        <ErrorView
          message={
            error === 'offline'
              ? 'No connection to YouTube'
              : 'This video cannot be played here'
          }
          onRetry={() => {
            setError(null);
            setAttempt(attempt + 1);
          }}
        />
        <Text
          style={styles.link}
          onPress={() =>
            Linking.openURL(`https://www.youtube.com/watch?v=${videoId}`)
          }>
          Open in YouTube
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, size]}>
      {isFocused && (
        <WebView
          key={`${videoId}-${attempt}`}
          source={source}
          originWhitelist={['*']}
          style={styles.player}
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          setSupportMultipleWindows={false}
          scrollEnabled={false}
          onMessage={onMessage}
          onShouldStartLoadWithRequest={onNavigate}
          startInLoadingState
          renderLoading={() => (
            <ActivityIndicator
              size={'large'}
              color={'gray'}
              style={styles.loader}
            />
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {backgroundColor: '#000'},
  // Slight transparency avoids an Android crash during screen transitions.
  player: {backgroundColor: '#000', opacity: 0.99},
  loader: {...StyleSheet.absoluteFillObject, backgroundColor: '#000'},
  link: {color: 'lightblue', textAlign: 'center', padding: 10},
});
