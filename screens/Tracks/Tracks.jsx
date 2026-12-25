import {useNavigation} from '@react-navigation/native';
import {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Fontisto';

import {ErrorView} from '../../components';
import {musicService} from '../../services';

const Track = ({song}) => {
  const navigation = useNavigation();

  return (
    <Pressable
      style={styles.track}
      onPress={() => navigation.navigate('TrackDetails', {trackId: song.id})}>
      <Image
        source={{uri: song.thumbnail}}
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {song.artist}
        </Text>
        <Text style={styles.album} numberOfLines={1}>
          {song.album}
        </Text>
      </View>
    </Pressable>
  );
};

export const Tracks = () => {
  const [typing, setTyping] = useState('');
  // Changing the request object starts a new load.
  const [request, setRequest] = useState({name: '', page: 1});
  const [tracks, setTracks] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const {name, page} = request;
    let isActual = true;
    setIsLoading(true);
    setError(null);

    const load = name
      ? musicService.searchSongs(name).then(songs => ({songs, next: false}))
      : musicService
          .getSongs(page)
          .then(songs => ({songs, next: songs.length > 0}));

    load
      .then(({songs, next}) => {
        if (isActual) {
          setTracks(prev => (page === 1 ? songs : [...prev, ...songs]));
          setHasMore(next);
        }
      })
      .catch(reason => isActual && setError(reason))
      .then(() => isActual && setIsLoading(false));

    return () => {
      isActual = false;
    };
  }, [request]);

  const search = name => {
    setTracks([]);
    setRequest({name: name.trim(), page: 1});
  };

  const loadMore = () => {
    if (hasMore && !isLoading && !error) {
      setRequest({...request, page: request.page + 1});
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.search_bar}>
        <Icon size={18} name={'search'} color={'white'} />
        <TextInput
          style={styles.input}
          value={typing}
          onChangeText={setTyping}
          onSubmitEditing={() => search(typing)}
          returnKeyType={'search'}
          placeholder={'Search'}
          placeholderTextColor={'lightgray'}
        />
        {typing !== '' && (
          <Icon
            size={16}
            name={'close'}
            color={'white'}
            onPress={() => {
              setTyping('');
              search('');
            }}
          />
        )}
      </View>

      {error && !tracks.length ? (
        <ErrorView
          message={'Could not load the tracks'}
          onRetry={() => setRequest({...request})}
        />
      ) : (
        <FlatList
          data={tracks}
          keyExtractor={(song, index) => `${song.id}-${index}`}
          renderItem={({item}) => <Track song={item} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            isLoading ? null : <Text style={styles.empty}>Nothing found</Text>
          }
          ListFooterComponent={
            isLoading ? (
              <ActivityIndicator
                size={'large'}
                color={'gray'}
                style={styles.loader}
              />
            ) : error ? (
              <Text
                style={styles.retry}
                onPress={() => setRequest({...request})}>
                Could not load more. Tap to try again
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: 'black'},
  search_bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    borderRadius: 5,
    margin: 8,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 17,
    paddingVertical: 8,
    marginLeft: 8,
    color: 'white',
  },
  track: {flexDirection: 'row', marginTop: 15, paddingHorizontal: 8},
  image: {height: 80, width: 80, borderRadius: 2},
  info: {flex: 1, marginLeft: 10, marginTop: 3},
  title: {fontSize: 17, color: 'white'},
  artist: {fontSize: 16, color: 'gray'},
  album: {fontSize: 14, color: 'darkgray', paddingTop: 6},
  loader: {margin: 20},
  empty: {color: 'gray', fontSize: 16, textAlign: 'center', margin: 40},
  retry: {color: 'lightblue', textAlign: 'center', padding: 20},
});
