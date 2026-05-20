import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { colors }
from '../../../theme/colors';

import { spacing }
from '../../../theme/spacing';

import { radius }
from '../../../theme/radius';

import { typography }
from '../../../theme/typography';

export default function PaymentCard({
  payment,
  onPress,
}: any) {
  const date = new Date(
    payment.payment_date
  );

  const formattedDate =
    date.toLocaleDateString('ar');

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <Text style={styles.student}>
        #{payment.student_id} -{' '}
        {payment.first_name}{' '}
        {payment.last_name}
      </Text>

      <View style={styles.row}>
        <Text style={styles.amount}>
          ${payment.amount}
        </Text>

        <Text style={styles.date}>
          {formattedDate}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
        flex: 1,

    backgroundColor: colors.white,

    borderRadius: radius.lg,

    padding: spacing.lg,

    marginBottom: spacing.md,

    minHeight: 110,

    justifyContent: "center",

    borderWidth: 1,
    borderColor: colors.border,

    elevation: 2,
  },

  student: {
    textAlign: 'right',

    color:
      colors.textPrimary,

    fontWeight:
      typography.fontWeight.bold,

    marginBottom:
      spacing.md,
  },

  row: {
    flexDirection:
      'row-reverse',

    justifyContent:
      'space-between',
  },

  amount: {
    color:
      colors.successText,

    fontWeight:
      typography.fontWeight.bold,

    fontSize:
      typography.fontSize.lg,
  },

  date: {
    color:
      colors.textSecondary,
  },
});