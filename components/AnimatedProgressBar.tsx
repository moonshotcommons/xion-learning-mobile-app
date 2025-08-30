import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from '@/hooks/useThemeColor';
import { ThemedText } from '@/components/ThemedText';

interface AnimatedProgressBarProps {
  progress: number; // 0-100
  height?: number;
  showPercentage?: boolean;
  animated?: boolean;
  gradient?: boolean;
}

export function AnimatedProgressBar({ 
  progress, 
  height = 8, 
  showPercentage = true, 
  animated = true,
  gradient = true 
}: AnimatedProgressBarProps) {
  const animatedWidth = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const progressBackground = useThemeColor({}, 'progressBackground');
  const progressFill = useThemeColor({}, 'progressFill');
  const gradientStart = useThemeColor({}, 'gradientStart');
  const gradientEnd = useThemeColor({}, 'gradientEnd');

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(animatedWidth, {
          toValue: progress,
          duration: 1000,
          useNativeDriver: false,
        }),
        // Pulse effect for active progress
        progress > 0 && progress < 100 ? 
          Animated.loop(
            Animated.sequence([
              Animated.timing(pulseAnim, {
                toValue: 1.05,
                duration: 1500,
                useNativeDriver: true,
              }),
              Animated.timing(pulseAnim, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
              }),
            ])
          ) : Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          })
      ]).start();
    } else {
      animatedWidth.setValue(progress);
    }
  }, [progress, animated]);

  const widthInterpolation = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <View style={[styles.progressBackground, { height, backgroundColor: progressBackground }]}>
        <Animated.View
          style={[
            styles.progressContainer,
            {
              width: widthInterpolation,
              height,
              transform: [{ scaleY: pulseAnim }],
            },
          ]}
        >
          {gradient ? (
            <LinearGradient
              colors={[gradientStart, gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.progressFill}
            />
          ) : (
            <View style={[styles.progressFill, { backgroundColor: progressFill }]} />
          )}
        </Animated.View>
        
        {/* Shimmer effect for completed progress */}
        {progress === 100 && (
          <Animated.View
            style={[
              styles.shimmer,
              {
                transform: [
                  {
                    translateX: animatedWidth.interpolate({
                      inputRange: [0, 100],
                      outputRange: [-50, 50],
                    }),
                  },
                ],
              },
            ]}
          />
        )}
      </View>
      
      {showPercentage && (
        <ThemedText style={styles.percentageText}>
          {Math.round(progress)}%
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBackground: {
    flex: 1,
    borderRadius: 100,
    overflow: 'hidden',
    position: 'relative',
  },
  progressContainer: {
    borderRadius: 100,
    overflow: 'hidden',
  },
  progressFill: {
    flex: 1,
    borderRadius: 100,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 100,
  },
  percentageText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
});