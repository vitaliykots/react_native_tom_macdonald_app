import {useNavigation} from '@react-navigation/native';
import {useState} from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import imageTom from '../../assets/TomMacDonald.jpg';
import {ErrorView, YouTubePlayer} from '../../components';
import {videoFeeds} from '../../configs';
import {useLibrary, useVideos} from '../../hooks';

const popular = videoFeeds.find(({key}) => key === 'popular');

const Button = ({icon, title, onPress}) => (
  <Pressable onPress={onPress} style={styles.button}>
    <Icon size={24} name={icon} color={'lightgray'} />
    <Text style={styles.button_text}>{title}</Text>
  </Pressable>
);

export const Home = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const {addToHistory} = useLibrary();
  const {videos, isLoading, error, reload} = useVideos(popular.playlistId);
  // A random starting point; "next" then walks through the list.
  const [position, setPosition] = useState(() =>
    Math.floor(Math.random() * 1000),
  );

  const video = videos.length ? videos[position % videos.length] : null;
  const next = () => setPosition(value => value + 1);

  return (
    <ImageBackground
      source={imageTom}
      style={styles.container}
      imageStyle={styles.background}>
      <StatusBar backgroundColor={'black'} barStyle={'light-content'} />
      <Text style={[styles.name, {marginTop: insets.top + 30}]}>
        Tom MacDonald
      </Text>

      <View style={styles.player}>
        {video ? (
          <>
            <YouTubePlayer
              videoId={video.id}
              onPlay={() => addToHistory(video)}
              onEnd={next}
            />
            <Text style={styles.title} numberOfLines={2}>
              {video.title}
            </Text>
          </>
        ) : isLoading ? (
          <ActivityIndicator size={'large'} color={'white'} />
        ) : (
          <ErrorView
            message={error ? 'Could not load the videos' : 'No videos found'}
            onRetry={reload}
          />
        )}
      </View>

      <View style={[styles.buttons, {marginBottom: insets.bottom + 30}]}>
        {video && (
          <Button icon={'play-skip-forward'} title={'Next'} onPress={next} />
        )}
        <Button
          icon={'logo-youtube'}
          title={'Videos'}
          onPress={() => navigation.navigate('Videos')}
        />
        <Button
          icon={'menu'}
          title={'Menu'}
          onPress={() => navigation.navigate('Transition')}
        />
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'space-between',
  },
  background: {opacity: 0.35},
  name: {
    color: 'white',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  player: {minHeight: 280, justifyContent: 'center'},
  title: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    paddingHorizontal: 15,
    paddingTop: 12,
  },
  buttons: {flexDirection: 'row', justifyContent: 'space-evenly'},
  button: {
    minWidth: 100,
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 10,
    padding: 12,
  },
  button_text: {color: 'white', marginTop: 4, textTransform: 'uppercase'},
});
