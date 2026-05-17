import { I18nManager } from 'react-native';
import 'react-native-gesture-handler';

import RootNavigator from './src/navigation/RootNavigator';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function App() {
  return <RootNavigator />;
}