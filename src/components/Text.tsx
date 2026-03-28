/**
 * Film Kulture Text Component
 * 
 * A styled text component that uses our typography system.
 * Ensures consistent text styling throughout the app.
 */

import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { textStyles, TextStyleKey } from '../theme/typography';
import { colors } from '../theme/colors';

interface TextProps extends RNTextProps {
  /** Typography variant from our design system */
  variant?: TextStyleKey;
  /** Text color - defaults to textPrimary */
  color?: keyof typeof colors | string;
  /** Center the text */
  center?: boolean;
  /** Make text uppercase */
  uppercase?: boolean;
}

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  color = 'textPrimary',
  center = false,
  uppercase = false,
  style,
  children,
  ...props
}) => {
  // Get the color value - either from our palette or use as-is
  const textColor = color in colors 
    ? colors[color as keyof typeof colors] 
    : color;

  return (
    <RNText
      style={[
        textStyles[variant],
        { color: textColor },
        center && styles.center,
        uppercase && styles.uppercase,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
  uppercase: {
    textTransform: 'uppercase',
  },
});

export default Text;
