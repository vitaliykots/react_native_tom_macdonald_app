import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {AlbumDetails} from '../AlbumDetails';
import {Albums} from '../Albums';
import {Artist} from '../Artist';
import {Home} from '../Home';
import {TrackDetails} from '../TrackDetails';
import {Tracks} from '../Tracks';
import {Transition} from '../Transition';
import {VideoPlayer} from '../VideoPlayer';
import {Videos} from '../Videos';

const Stack = createNativeStackNavigator();

export const Navigation = () => (
  <NavigationContainer>
    <Stack.Navigator
      initialRouteName={'Home'}
      screenOptions={{
        headerStyle: {backgroundColor: 'black'},
        headerTintColor: 'darkgray',
      }}>
      <Stack.Screen
        name="Home"
        component={Home}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Transition"
        component={Transition}
        options={{title: 'Menu'}}
      />
      <Stack.Screen name="Videos" component={Videos} />
      <Stack.Screen
        name="VideoPlayer"
        component={VideoPlayer}
        options={{title: ''}}
      />
      <Stack.Screen name="Artist" component={Artist} />
      <Stack.Screen name="Tracks" component={Tracks} />
      <Stack.Screen
        name="TrackDetails"
        component={TrackDetails}
        options={{title: ''}}
      />
      <Stack.Screen name="Albums" component={Albums} />
      <Stack.Screen
        name="AlbumDetails"
        component={AlbumDetails}
        options={{title: ''}}
      />
    </Stack.Navigator>
  </NavigationContainer>
);
