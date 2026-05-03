import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface FloatingAIProps {
  onPress: () => void;
  onAction?: (action: string) => void;
}

const quickActions = [
  { id: 'clarity', icon: 'zap' as const, label: 'Clarity', color: '#4A9EFF' },
  { id: 'simplify', icon: 'minus-circle' as const, label: 'Simplify', color: '#34D399' },
  { id: 'professional', icon: 'briefcase' as const, label: 'Professional', color: '#FBBF24' },
  { id: 'grammar', icon: 'check-circle' as const, label: 'Fix Grammar', color: '#7C6AF7' },
];

export function FloatingAI({ onPress, onAction }: FloatingAIProps) {
  const colors = useColors();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const expandAnim = useRef(new Animated.Value(0)).current;
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1.0, duration: 1500, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExpanded(true);
    Animated.spring(expandAnim, {
      toValue: 1,
      useNativeDriver: true,
      damping: 15,
      stiffness: 200,
    }).start();
  };

  const handleClose = () => {
    Animated.spring(expandAnim, {
      toValue: 0,
      useNativeDriver: true,
      damping: 20,
      stiffness: 300,
    }).start(() => setExpanded(false));
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {expanded && (
        <>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={handleClose} activeOpacity={1} />
          {quickActions.map((action, index) => {
            const angle = -90 - index * 30;
            const rad = (angle * Math.PI) / 180;
            const dist = 80;
            const x = Math.cos(rad) * dist;
            const y = Math.sin(rad) * dist;

            return (
              <Animated.View
                key={action.id}
                style={{
                  position: 'absolute',
                  bottom: 28 - y,
                  right: 28 - x,
                  transform: [{ scale: expandAnim }],
                  opacity: expandAnim,
                  alignItems: 'center',
                }}
              >
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    onAction?.(action.id);
                    handleClose();
                  }}
                  style={[
                    styles.quickAction,
                    { backgroundColor: action.color },
                  ]}
                >
                  <Feather name={action.icon} size={16} color="#fff" />
                </TouchableOpacity>
                <Text style={{ fontSize: 10, color: colors.textSecondary, marginTop: 4 }}>{action.label}</Text>
              </Animated.View>
            );
          })}
        </>
      )}

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
          }}
          onLongPress={handleLongPress}
          delayLongPress={400}
          activeOpacity={0.85}
          style={[styles.button, { shadowColor: colors.accentPurple }]}
        >
          <View style={[styles.buttonInner, { backgroundColor: colors.accentPurple }]}>
            <Feather name="zap" size={22} color="#fff" />
          </View>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 96,
    right: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  buttonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
});
