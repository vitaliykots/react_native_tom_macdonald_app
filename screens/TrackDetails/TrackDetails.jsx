import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';

import { ErrorView } from '../../components';
import { videoFeeds } from '../../configs';
import { musicService, youtubeService } from '../../services';

export const TrackDetails = () => {

    const navigation = useNavigation();
    const { params } = useRoute();
    const { trackId } = params;

    const [track, setTrack] = useState({});
    const [lyrics, setLyrics] = useState(null);
    const [recommendations, setReccomendations] = useState([]);
    const [error, setError] = useState(null);
    const [lyricsMessage, setLyricsMessage] = useState(null);
    const [video, setVideo] = useState(null);

    const load = () => {
      setError(null);
      musicService.getSong(trackId).then(setTrack).catch(setError);
      musicService.getMoreSongs(trackId).then(setReccomendations).catch(() => {});
    };

    useEffect(load, [trackId]);

    // The clip opens in the app when it is among the loaded channel videos.
    useEffect(() => {
      if (!track.title) {
        return;
      }
      const name = track.title.replace(/\s*[([].*/, '').toLowerCase();
      videoFeeds.filter(({ key }) => key !== 'shorts').forEach(({ playlistId }) =>
        youtubeService.getVideos(playlistId).then(({ videos }) => {
          const found = videos.find(({ title }) => title.toLowerCase().includes(`"${name}"`));
          if (found) {
            setVideo(found);
          }
        }).catch(() => {}));
    }, [track]);

    const getLyrics = () => {
      setLyricsMessage(null);
      musicService.getLyrics(track)
        .then(text => (text ? setLyrics(text) : setLyricsMessage('No lyrics for this track yet')))
        .catch(() => setLyricsMessage('Could not load the lyrics'));
    };
    const hideLyrics = () => setLyrics(null);


    const date = new Date(track.releaseDate);
    const fullDate = date.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    const fullTitle = `${track.title} by ${track.artist}`;
    const watch = () => (video
      ? navigation.navigate('VideoPlayer', { videos: [video], index: 0 })
      : Linking.openURL(`https://www.youtube.com/results?search_query=${encodeURIComponent(`${track.artist} ${track.title}`)}`).catch(() => {}));
    const share = () => Share.share({ message: `${fullTitle}\n${track.url}` }).catch(() => {});

    if (error) {
      return <ErrorView message={'Could not load the track'} onRetry={load} />;
    }

    const Recommended_Track = ({ recommended_song }) => {
      return (
        <View style={styles.child_container}>
          <Pressable onPress={() => navigation.push('TrackDetails', { trackId: recommended_song.id })}>
            <Image source={{ uri: recommended_song.thumbnail }}
                   style={{ width: 50, height: 50, alignSelf: 'center' }} />

            {recommended_song.title.length > 10 ? (
              <Text style={{
                fontSize: 13,
                textAlign: 'center',
                color: 'lightgray',
              }}>{recommended_song.title.slice(0, 10)}...</Text>
            ) : <Text style={{ fontSize: 13, textAlign: 'center', color: 'lightgray' }}>{recommended_song.title}</Text>}

          </Pressable>
        </View>
      );
    };

    return (
      <>
        {track.image ? (
          <>
            <ScrollView style={{ backgroundColor: '#000' }}>
              <View style={styles.container}>

                <Pressable onPress={() => Linking.openURL(track.url).catch(() => {})}>
                  <Image source={{ uri: track.image }} style={styles.image} />
                </Pressable>

                <View style={{ flexDirection: 'row' }}>
                  <Pressable onPress={watch} style={styles.button}>
                    <Text style={{ color: 'black' }}>{video ? 'WATCH VIDEO' : 'FIND ON YOUTUBE'}</Text>
                  </Pressable>
                  <Pressable onPress={share} style={styles.button}><Text style={{ color: 'black' }}>SHARE</Text></Pressable>
                </View>

                <View style={styles.text}>
                  <Text style={styles.full_title}>{fullTitle}</Text>
                  {!lyrics ? (
                      <Pressable onPress={getLyrics} style={styles.button}><Text style={{color: 'black'}}>SHOW LYRICS</Text></Pressable>)
                    : (
                      <Pressable onPress={hideLyrics} style={styles.button}><Text style={{color: 'black'}}>HIDE LYRICS</Text></Pressable>)
                  }
                  {lyricsMessage && <Text style={{ color: 'orange' }}>{lyricsMessage}</Text>}
                  <View style={{ paddingLeft: 15, paddingRight: 15 }}>
                    {lyrics && <Text style={styles.lyrics}>{lyrics}</Text>}
                  </View>
                </View>

                {!lyrics && track.releaseDate && (
                  <Text style={styles.release}>Released {fullDate}</Text>
                )}
              </View>

            </ScrollView>

            {lyrics === null && (
              <View style={{ height: 110, backgroundColor: '#1A1110' }}>
                <Text
                  style={styles.recommended_text}>Recommendations</Text>
                <FlatList horizontal data={recommendations}
                          renderItem={({ item }) => <Recommended_Track recommended_song={item} />} />
              </View>
            )}

          </>
        ) : <ActivityIndicator size={'large'} color={'gray'} style={{ backgroundColor: '#000', flex: 1 }} />}
      </>);
  }
;
const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: Dimensions.get('window').height - 180,
    position: 'relative',
  }, image: {
    width: 250, height: 250, marginTop: 10,
  }, text: {
    marginTop: 5, alignItems: 'center',
  }, button: {
    backgroundColor: 'white',
    borderRadius: 5,
    margin: 5,
    padding: 10,
  },
  release: {
    color: 'gray',
    position: 'absolute',
    bottom: 0,
    right: 10,
  },
  child_container: {
    width: 100,
    maxHeight: 100,
    alignItems: 'center',
  },
  lyrics: { color: 'lightgray', fontSize: 16, lineHeight: 24, marginVertical: 10 },
  full_title: {
    fontSize: 18, textAlign: 'center', color: 'white',
  },
  recommended_text: {
    textAlign: 'center', fontSize: 20, color: 'white', marginBottom: 5
  }
});
