import {useNavigation} from '@react-navigation/native';
import {useEffect, useRef} from 'react';
import {
  Animated,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import imageTom from '../../assets/TomMacDonald.jpg';

const items = [
  {title: 'Videos', icon: 'logo-youtube', screen: 'Videos'},
  {
    title: 'Favorites',
    icon: 'heart',
    screen: 'Videos',
    params: {tab: 'favorites'},
  },
  {title: 'Artist', icon: 'person', screen: 'Artist'},
  {title: 'Tracks', icon: 'musical-notes', screen: 'Tracks'},
  {title: 'Albums', icon: 'albums', screen: 'Albums'},
];

export const Transition = () => {
  const navigation = useNavigation();
  const values = useRef(items.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    Animated.stagger(
      120,
      values.map(value =>
        Animated.timing(value, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [values]);

  return (
    <ImageBackground
      source={imageTom}
      style={styles.container}
      imageStyle={styles.background}
      blurRadius={4}>
      {items.map(({title, icon, screen, params}, index) => (
        <Animated.View
          key={title}
          style={{
            opacity: values[index],
            transform: [
              {
                translateY: values[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [-200, 0],
                }),
              },
            ],
          }}>
          <Pressable
            onPress={() => navigation.navigate(screen, params)}
            style={styles.item}>
            <Icon size={30} name={icon} color={'lightgray'} />
            <Text style={styles.title}>{title}</Text>
          </Pressable>
        </Animated.View>
      ))}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  background: {opacity: 0.4},
  item: {
    width: 220,
    flexDirection: 'row',
    alignItems: 'center',
    margin: 5,
    padding: 12,
    paddingLeft: 24,
    backgroundColor: '#000',
    borderRadius: 10,
  },
  title: {
    fontSize: 22,
    color: 'white',
    textTransform: 'uppercase',
    marginLeft: 16,
  },
});
