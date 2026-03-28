/**
 * Film Kulture Paywall Modal Component
 * 
 * A beautiful, trust-building paywall that appears before paid content.
 * Features blurred backdrop, clear pricing, and premium CTAs.
 */

import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ImageSourcePropType,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { Button } from './Button';
import { colors, gradients } from '../theme/colors';
import { spacing, borderRadius, shadows } from '../theme/spacing';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PaywallModalProps {
  /** Is modal visible */
  visible: boolean;
  /** Film/series title */
  title: string;
  /** Creator name */
  creator?: string;
  /** Poster image */
  posterUrl: string | ImageSourcePropType;
  /** Price in Naira */
  price: number;
  /** Is this a micro-drama series? */
  isSeries?: boolean;
  /** Episode number (for series) */
  episodeNumber?: number;
  /** Close handler */
  onClose: () => void;
  /** Pay handler */
  onPay: () => void;
  /** Loading state */
  isLoading?: boolean;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  visible,
  title,
  creator,
  posterUrl,
  price,
  isSeries = false,
  episodeNumber,
  onClose,
  onPay,
  isLoading = false,
}) => {
  const handleClose = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const imageSource = typeof posterUrl === 'string'
    ? { uri: posterUrl }
    : posterUrl;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* Blurred Background */}
        <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />

        {/* Background poster (blurred) */}
        <Image
          source={imageSource}
          style={styles.backgroundPoster}
          blurRadius={20}
        />
        <View style={styles.backgroundOverlay} />

        {/* Close Button */}
        <TouchableOpacity
          onPress={handleClose}
          style={styles.closeButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text variant="h2" color="textPrimary">×</Text>
        </TouchableOpacity>

        {/* Content Card */}
        <View style={[styles.card, shadows.xl]}>
          {/* Mini Poster */}
          <View style={styles.posterContainer}>
            <Image
              source={imageSource}
              style={styles.poster}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', colors.surfaceElevated]}
              style={styles.posterGradient}
            />
          </View>

          {/* Info */}
          <View style={styles.info}>
            {/* Title */}
            <Text variant="sectionTitle" color="textPrimary" center>
              {title}
            </Text>

            {creator && (
              <Text variant="creatorName" color="textSecondary" center>
                by {creator}
              </Text>
            )}

            {/* Divider */}
            <View style={styles.divider} />

            {/* Unlock Message */}
            <Text variant="body" color="textSecondary" center>
              {isSeries
                ? `Unlock all episodes from Episode ${episodeNumber || 6} onwards`
                : 'Pay once to watch this film'}
            </Text>

            {/* Price Display */}
            <View style={styles.priceContainer}>
              <Text variant="caption" color="textMuted" uppercase>
                One-time payment
              </Text>
              <Text variant="heroTitle" color="gold" style={styles.price}>
                ₦{price.toLocaleString()}
              </Text>
            </View>

            {/* Benefits */}
            <View style={styles.benefits}>
              <BenefitItem text="Instant access" />
              <BenefitItem text="5 free shares included" />
              <BenefitItem text="Support the filmmaker" />
            </View>

            {/* CTA Buttons */}
            <View style={styles.buttons}>
              <Button
                title={isLoading ? 'Processing...' : 'Pay Now'}
                variant="premium"
                size="lg"
                fullWidth
                onPress={onPay}
                loading={isLoading}
              />
              <Button
                title="Maybe Later"
                variant="ghost"
                size="md"
                fullWidth
                onPress={onClose}
              />
            </View>

            {/* Trust Badge */}
            <View style={styles.trustBadge}>
              <Text variant="caption" color="textMuted" center>
                🔒 Secure payment via Paystack
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Benefit item component
const BenefitItem: React.FC<{ text: string }> = ({ text }) => (
  <View style={styles.benefitItem}>
    <View style={styles.benefitDot} />
    <Text variant="bodySmall" color="textSecondary">
      {text}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing['5'],
  },
  backgroundPoster: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    opacity: 0.3,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  closeButton: {
    position: 'absolute',
    top: spacing['12'],
    right: spacing['5'],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
  },
  posterContainer: {
    height: 160,
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  info: {
    padding: spacing['6'],
    gap: spacing['3'],
    marginTop: -spacing['8'],
  },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceHighlight,
    marginVertical: spacing['2'],
  },
  priceContainer: {
    alignItems: 'center',
    paddingVertical: spacing['4'],
  },
  price: {
    marginTop: spacing['1'],
  },
  benefits: {
    gap: spacing['2'],
    paddingVertical: spacing['2'],
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing['2'],
  },
  benefitDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.terracotta,
  },
  buttons: {
    gap: spacing['2'],
    marginTop: spacing['4'],
  },
  trustBadge: {
    paddingTop: spacing['4'],
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
    marginTop: spacing['2'],
  },
});

export default PaywallModal;
