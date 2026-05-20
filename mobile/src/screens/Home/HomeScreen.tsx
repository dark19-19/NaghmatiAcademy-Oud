import { View, Text, RefreshControl } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { spacing } from '../../theme';

import {
  useEffect,
  useState
} from 'react';

import {
  autoCompleteLessons,
} from '../../api/lessons';

export default function HomeScreen() {
  useEffect(() => {
    autoCompleteLessons();
  }, []);

  async function handleAutoComplete() {
  try {
    await autoCompleteLessons();
  } catch (err) {
    console.log(err);
  }
}

// const [refreshing, setRefreshing] = useState(false);
//   async function handleRefresh() {
//     try {
//       setRefreshing(true);

//       // await loadLessons();
//     } catch (err) {
//       console.log(err);
//     } finally {
//       setRefreshing(false);
//     }
//   }

handleAutoComplete();

  return (
    <SafeAreaView style={{ flex: 1, padding: spacing.md }} edges={['top']}>
      <Text>الرئيسية</Text>
    </SafeAreaView>
  );
}