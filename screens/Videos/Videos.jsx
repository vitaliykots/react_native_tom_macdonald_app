import {useNavigation, useRoute} from '@react-navigation/native';
import {useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import {ErrorView, VideoCard} from '../../components';
import {channelUrl, videoFeeds} from '../../configs';
import {useLibrary, useVideos} from '../../hooks';

const tabs = [
  ...videoFeeds,
  {key: 'favorites', title: 'Favorites'},
  {key: 'history', title: 'History'},
];

const VideoList = ({videos, query, emptyText, ...props}) => {
  const navigation = useNavigation();
  const text = query.trim().toLowerCase();
  const found = text
    ? videos.filter(({title}) => title.toLowerCase().includes(text))
    : videos;

  return (
    <FlatList
      data={found}
      keyExtractor={video => video.id}
      renderItem={({item, index}) => (
        <VideoCard
          video={item}
          onPress={() =>
            navigation.navigate('VideoPlayer', {videos: found, index})
          }
        />
      )}
      ListEmptyComponent={
        <Text style={styles.empty}>{text ? 'Nothing found' : emptyText}</Text>
      }
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps={'handled'}
      {...props}
    />
  );
};

const ChannelVideos = ({playlistId, query}) => {
  const {
    videos,
    isLoading,
    isCached,
    error,
    nextPageToken,
    reload,
    loadMore,
  } = useVideos(playlistId);

  if (!videos.length && isLoading) {
    return (
      <ActivityIndicator size={'large'} color={'gray'} style={styles.loader} />
    );
  }
  if (!videos.length && error) {
    return <ErrorView message={'Could not load the videos'} onRetry={reload} />;
  }

  return (
    <>
      {(isCached || error) && (
        <Text style={styles.notice}>No connection. Showing the saved list.</Text>
      )}
      <VideoList
        videos={videos}
        query={query}
        emptyText={'No videos yet'}
        refreshing={isLoading}
        onRefresh={reload}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          nextPageToken ? (
            <ActivityIndicator color={'gray'} style={styles.footer} />
          ) : (
            <Text
              style={styles.more}
              onPress={() => Linking.openURL(channelUrl)}>
              Open the whole channel on YouTube
            </Text>
          )
        }
      />
    </>
  );
};

export const Videos = () => {
  const {params} = useRoute();
  const {favorites, history, clearHistory} = useLibrary();
  const [selected, setSelected] = useState(params?.tab ?? tabs[0].key);
  const [query, setQuery] = useState('');

  const {playlistId} = tabs.find(({key}) => key === selected);

  return (
    <View style={styles.container}>
      <View style={styles.search}>
        <Icon size={20} name={'search'} color={'white'} />
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={'Search'}
          placeholderTextColor={'lightgray'}
        />
        {query !== '' && (
          <Icon
            size={22}
            name={'close'}
            color={'white'}
            onPress={() => setQuery('')}
          />
        )}
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map(({key, title}) => (
            <Pressable
              key={key}
              onPress={() => setSelected(key)}
              style={[styles.tab, key === selected && styles.tab_selected]}>
              <Text
                style={
                  key === selected ? styles.tab_text_selected : styles.tab_text
                }>
                {title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {playlistId ? (
        <ChannelVideos
          key={playlistId}
          playlistId={playlistId}
          query={query}
        />
      ) : selected === 'favorites' ? (
        <VideoList
          videos={favorites}
          query={query}
          emptyText={'Tap the heart next to a video to keep it here'}
        />
      ) : (
        <VideoList
          videos={history}
          query={query}
          emptyText={'Videos you watch will appear here'}
          ListFooterComponent={
            history.length ? (
              <Text style={styles.more} onPress={clearHistory}>
                Clear history
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#000'},
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    borderRadius: 5,
    margin: 8,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    color: 'white',
    fontSize: 17,
    paddingVertical: 8,
    marginLeft: 8,
  },
  tab: {
    backgroundColor: '#222',
    borderRadius: 20,
    marginLeft: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  tab_selected: {backgroundColor: 'white'},
  tab_text: {color: 'lightgray', fontSize: 15},
  tab_text_selected: {color: 'black', fontSize: 15},
  list: {paddingBottom: 20},
  loader: {flex: 1},
  footer: {margin: 20},
  empty: {color: 'gray', fontSize: 16, textAlign: 'center', margin: 40},
  notice: {color: 'orange', textAlign: 'center', paddingTop: 10},
  more: {color: 'lightblue', fontSize: 15, textAlign: 'center', padding: 20},
});
