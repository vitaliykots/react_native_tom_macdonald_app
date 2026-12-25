import {
  Text,
  View,
  ScrollView,
  FlatList,
  Image,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';

import { ErrorView } from '../../components';
import { musicService } from '../../services';

export const Albums = () => {
  const [albums, setAlbums] = useState([]);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  const load = () => {
    setError(null);
    musicService.getAlbums().then(setAlbums).catch(setError);
  };

  useEffect(load, []);

  if (error) {
    return <ErrorView message={'Could not load the albums'} onRetry={load} />;
  }

  const Album = (album) => {
    return (
      <View>
        <Pressable onPress={() => navigation.navigate('AlbumDetails', { albumId: album.id })} style={styles.child_container}>
          <Image source={{ uri: album.thumbnail }} style={styles.image} />
          <View style={styles.info}>
            <Text style={styles.album_name}>{album.name}</Text>
            <Text style={styles.artist_name} numberOfLines={2}>{album.artist}</Text>
            <Text style={{ color: 'gray' }}>{new Date(album.releaseDate).getFullYear()}</Text>
          </View>
        </Pressable>
      </View>
    );
  };

  return (
    albums.length ? (
        <FlatList data={albums} renderItem={({ item }) => <Album {...item} />}
                  style={{ backgroundColor: '#000' }} />
      ) :
      <ActivityIndicator size={'large'} color={'gray'} style={{ backgroundColor: '#000', flex: 1 }} />
  );
};

const styles = StyleSheet.create({
  child_container: {
    margin: 10,
    flexDirection: 'row',
  },
  image: {
    height: 105,
    width: 105,
  },
  info: {
    flex: 1, margin: 12,
  },
  album_name: {
    fontSize: 17, fontWeight: 'bold', color: 'white'
  },
  artist_name: {
    fontSize: 16, fontWeight: 'bold', color: 'gray'
  }
});
