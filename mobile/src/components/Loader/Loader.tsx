import {
  ActivityIndicator,
  View,
  StyleSheet,
} from 'react-native';

import { colors } from '../../theme/colors';

export default function Loader() {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size="large"
        color={colors.primaryDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 40,
  },
});