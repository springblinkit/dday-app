import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '@/context/AppContext';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
}

export function SegmentedRow<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  const { palette } = useApp();
  return (
    <View style={[styles.row, { backgroundColor: palette.surfaceAlt }]}>
      {options.map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            style={[
              styles.btn,
              sel && { backgroundColor: palette.primary },
            ]}
            onPress={() => onChange(o.value)}
          >
            <Text
              style={{
                color: sel ? palette.primaryText : palette.text,
                fontSize: 13,
                fontWeight: '600',
              }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    flexWrap: 'wrap',
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    margin: 2,
  },
});
