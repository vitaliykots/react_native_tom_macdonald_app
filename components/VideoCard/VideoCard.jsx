import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import {useLibrary} from '../../hooks';
import {formatViews} from '../../services';

const describe = ({views, publishedAt}) =>
  [
    views > 0 && formatViews(views),
    publishedAt && new Date(publishedAt).toLocaleDateString(),
  ]
    .filter(Boolean)
    .join('  •  ');

export const VideoCard = ({video, onPress}) => {
  const {favorites, toggleFavorite} = useLibrary();
  const isFavorite = favorites.some(({id}) => id === video.id);

  return (
    <View style={styles.container}>
      <Pressable onPress={onPress} style={styles.content}>
        <Image source={{uri: video.thumbnail}} style={styles.image} />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>
            {video.title}
          </Text>
          <Text style={styles.details}>{describe(video)}</Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => toggleFavorite(video)}
        hitSlop={10}
        accessibilityLabel={
          isFavorite ? 'Remove from favorites' : 'Add to favorites'
        }
        style={styles.favorite}>
        <Icon
          size={22}
          name={isFavorite ? 'heart' : 'heart-outline'}
          color={isFavorite ? 'crimson' : 'gray'}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 8,
  },
  content: {flex: 1, flexDirection: 'row', alignItems: 'center'},
  image: {width: 142, height: 80, borderRadius: 4, backgroundColor: '#222'},
  info: {flex: 1, marginLeft: 10},
  title: {color: 'white', fontSize: 15},
  details: {color: 'gray', fontSize: 13, marginTop: 5},
  favorite: {padding: 8},
});
