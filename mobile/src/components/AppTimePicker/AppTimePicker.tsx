import React, {
  useState,
} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  StyleSheet
} from 'react-native';

import DateTimePicker
from '@react-native-community/datetimepicker';

import {colors} from '../../theme';


interface Props {
  label: string;

  value: string;

  onChange: (
    value: string
  ) => void;
}

export default function AppTimePicker({
  label,
  value,
  onChange,
}: Props) {
  const [
    showPicker,
    setShowPicker,
  ] = useState(false);

  function handleChange(
    event: any,
    selectedDate?: Date
  ) {
    setShowPicker(false);

    if (!selectedDate) {
      return;
    }

    const hours =
      selectedDate.getHours();

    const minutes =
      selectedDate
        .getMinutes()
        .toString()
        .padStart(2, '0');

    const suffix =
      hours >= 12
        ? 'PM'
        : 'AM';

    const formattedHour =
      hours % 12 || 12;

    const formatted =
      `${formattedHour}:${minutes} ${suffix}`;

    onChange(formatted);
  }

  return (
    <View
      style={styles.container}
    >
      <Text
        style={styles.label}
      >
        {label}
      </Text>

      <TouchableOpacity
        style={styles.input}
        onPress={() =>
          setShowPicker(true)
        }
      >
        <Text
          style={
            styles.value
          }
        >
          {value ||
            'اختر الوقت'}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={new Date()}
          mode="time"
          is24Hour={false}
          display={
            Platform.OS ===
            'ios'
              ? 'spinner'
              : 'default'
          }
          onChange={
            handleChange
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
      marginBottom: 16,
    },

    label: {
      marginBottom: 8,

      fontSize: 14,

      fontWeight: '600',

    },

    input: {
      borderWidth: 1,

      borderColor:
        colors.border,

      borderRadius: 12,

      paddingHorizontal: 14,

      paddingVertical: 14,
    
    },

    value: {
      fontSize: 16,
    },
  });