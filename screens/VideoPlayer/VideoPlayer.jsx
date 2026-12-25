import {useRoute} from '@react-navigation/native';
import {useState} from 'react';
import {
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import {VideoCard, YouTubePlayer} from '../../components';
import {useLibrary} from '../../hooks';

export const VideoPlayer = () => {
  const {params} = useRoute();
  // The list is fixed on opening, so favorites and history can change freely.
  const [{videos}] = useState(params);
  const [index, setIndex] = useState(params.index);
  const [autoplayNext, setAutoplayNext] = useState(true);
  const {favorites, toggleFavorite, addToHistory} = useLibrary();

  const video = videos[index];
  const isFavorite = favorites.some(({id}) => id === video.id);

  const share = () =>
    Share.share({
      message: `${video.title}\nhttps://youtu.be/${video.id}`,
    }).catch(() => {});

  return (
    <View style={styles.container}>
      <YouTubePlayer
        videoId={video.id}
        onPlay={() => addToHistory(video)}
        onEnd={() => {
          if (autoplayNext && index < videos.length - 1) {
            setIndex(index + 1);
          }
        }}
      />

      <FlatList
        data={videos}
        extraData={index}
        keyExtractor={({id}) => id}
        contentContainerStyle={styles.list}
        renderItem={({item, index: itemIndex}) =>
          itemIndex === index ? null : (
            <VideoCard video={item} onPress={() => setIndex(itemIndex)} />
          )
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{video.title}</Text>
            <View style={styles.actions}>
              <Pressable
                onPress={() => toggleFavorite(video)}
                style={styles.action}>
                <Icon
                  size={24}
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  color={isFavorite ? 'crimson' : 'lightgray'}
                />
                <Text style={styles.action_text}>Favorite</Text>
              </Pressable>
              <Pressable onPress={share} style={styles.action}>
                <Icon size={24} name={'share-social'} color={'lightgray'} />
                <Text style={styles.action_text}>Share</Text>
              </Pressable>
              {videos.length > 1 && (
                <View style={styles.action}>
                  <Switch
                    value={autoplayNext}
                    onValueChange={setAutoplayNext}
                    accessibilityLabel={'Play the next video automatically'}
                  />
                  <Text style={styles.action_text}>Autoplay</Text>
                </View>
              )}
            </View>
            {videos.length > 1 && <Text style={styles.next}>More videos</Text>}
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#000'},
  list: {paddingBottom: 20},
  header: {padding: 12},
  title: {color: 'white', fontSize: 19, fontWeight: 'bold'},
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  action: {alignItems: 'center', justifyContent: 'space-between'},
  action_text: {color: 'lightgray', marginTop: 5},
  next: {color: 'gray', fontSize: 17, marginTop: 18},
});
