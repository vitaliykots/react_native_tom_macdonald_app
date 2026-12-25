import {useEffect} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import SystemNavigationBar from 'react-native-system-navigation-bar';

import {LibraryProvider} from './hooks';
import {Navigation} from './screens/Navigation';

export default function App() {
  useEffect(() => {
    SystemNavigationBar.setNavigationColor('#000').catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <Navigation />
      </LibraryProvider>
    </SafeAreaProvider>
  );
}
