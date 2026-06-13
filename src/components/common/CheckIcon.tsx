import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';

interface Props {
  size?: number;
}

export default function CheckIcon({ size = 22 }: Props) {
  const scale = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animStyle, { width: size, height: size, borderRadius: size / 4 }]}>
      <Ionicons name="checkmark" size={size * 0.64} color="#FFF" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.teal,
    alignItems:      'center',
    justifyContent:  'center',
  },
});
