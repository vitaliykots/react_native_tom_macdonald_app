import {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import imageTom from '../../assets/TomMacDonald.jpg';
import {ErrorView} from '../../components';
import {artist, channelUrl} from '../../configs';
import {musicService} from '../../services';

const links = [
  {title: 'YouTube', icon: 'logo-youtube', url: channelUrl},
  {title: 'Apple Music', icon: 'musical-notes', url: artist.appleMusicUrl},
  {title: 'Wikipedia', icon: 'book', url: artist.wikiUrl},
];

export const Artist = () => {
  const [biography, setBiography] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    musicService.getBiography().then(setBiography).catch(setError);
  };

  useEffect(load, []);

  if (error) {
    return <ErrorView message={'Could not load the artist'} onRetry={load} />;
  }
  if (!biography) {
    return (
      <ActivityIndicator size={'large'} color={'gray'} style={styles.loader} />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={imageTom} style={styles.image} />
      <Text style={styles.name}>{artist.name}</Text>
      <Text style={styles.biography}>{biography}</Text>
      <Text style={styles.source}>Text: Wikipedia, CC BY-SA 4.0</Text>

      {links.map(({title, icon, url}) => (
        <Pressable
          key={title}
          onPress={() => Linking.openURL(url).catch(() => {})}
          style={styles.link}>
          <Icon size={22} name={icon} color={'lightgray'} />
          <Text style={styles.link_text}>{title}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  loader: {flex: 1, backgroundColor: '#000'},
  container: {backgroundColor: '#000'},
  content: {alignItems: 'center', padding: 20},
  image: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 3,
    borderColor: 'white',
  },
  name: {color: 'white', fontSize: 30, fontWeight: 'bold', marginVertical: 15},
  biography: {color: 'lightgray', fontSize: 17, lineHeight: 25},
  source: {color: 'gray', alignSelf: 'flex-end', marginVertical: 12},
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: '#222',
    borderRadius: 8,
    marginTop: 10,
    padding: 14,
  },
  link_text: {color: 'white', fontSize: 17, marginLeft: 12},
});
