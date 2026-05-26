import { I18nManager } from 'react-native';
import 'react-native-gesture-handler';

import RootNavigator from './src/navigation/RootNavigator';

import * as NavigationBar from 'expo-navigation-bar';

import {Platform} from 'react-native';

if (Platform.OS === 'android') {
  NavigationBar.setVisibilityAsync('hidden');
  NavigationBar.setBehaviorAsync('overlay-swipe');

}
import {initializeDatabase} from './src/database/init';
import { useEffect } from 'react';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function App() {
  useEffect(() => {
  initializeDatabase();
}, []);
  return <RootNavigator />;
}