import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useApp } from '@/context/AppContext';

interface Props {
  onPress: () => void;
}

export function FloatingButton({ onPress }: Props) {
  const { palette } = useApp();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: palette.primary,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={[styles.icon, { color: palette.primaryText }]}>+</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  icon: { fontSize: 36, fontWeight: '300', lineHeight: 40 },
});
