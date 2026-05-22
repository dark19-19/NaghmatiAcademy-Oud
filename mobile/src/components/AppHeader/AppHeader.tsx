import {
  View,
  Text,
  StyleSheet,
  Image,
} from 'react-native';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';
import { radius } from '../../theme';

export default function AppHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>
           أكاديمية نغمتي - صف العود
        </Text>

        <Image
          source={require('../../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",

    paddingHorizontal:
      spacing.sm,

    paddingVertical:
      spacing.sm,
  },

  content: {
    flexDirection: 'row-reverse',

    alignItems: 'center',

    justifyContent: "flex-end",

    textAlign: 'left',
    gap: spacing.sm,
  },

  logo: {
    width: 42,

    height: 42,
    borderRadius: radius.full,
    borderWidth: 0.5,
    borderColor: colors.primary,
  },

  title: {
    fontSize:
      typography.fontSize.xl,

    fontWeight:
      typography.fontWeight.bold,

    color:
      colors.primary,
  },
});