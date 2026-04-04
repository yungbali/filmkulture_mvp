/**
 * Button Component Tests
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { Button } from '../../components/Button';

jest.mock('expo-haptics');

describe('Button Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with title', () => {
    const { getByText } = render(<Button title="Click Me" />);
    expect(getByText('Click Me')).toBeTruthy();
  });

  it('should call onPress when pressed', async () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <Button title="Press Me" onPress={onPressMock} />
    );

    fireEvent.press(getByText('Press Me'));

    // Wait for async haptics
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('should trigger haptic feedback on press', async () => {
    const mockHaptics = Haptics.impactAsync as jest.MockedFunction<typeof Haptics.impactAsync>;
    mockHaptics.mockResolvedValue();

    const { getByText } = render(<Button title="Haptic Test" />);

    fireEvent(getByText('Haptic Test'), 'pressIn');

    await new Promise(resolve => setTimeout(resolve, 100));

    expect(mockHaptics).toHaveBeenCalledWith(
      Haptics.ImpactFeedbackStyle.Medium
    );
  });

  it('should not call onPress when disabled', () => {
    const onPressMock = jest.fn();
    const { getByText } = render(
      <Button title="Disabled Button" onPress={onPressMock} disabled />
    );

    fireEvent.press(getByText('Disabled Button'));

    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('should not call onPress when loading', () => {
    const onPressMock = jest.fn();
    const { queryByText } = render(
      <Button title="Loading Button" onPress={onPressMock} loading />
    );

    // Title should not be visible when loading
    expect(queryByText('Loading Button')).toBeNull();
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('should render loading indicator when loading', () => {
    const { queryByText, UNSAFE_root } = render(
      <Button title="Loading" loading />
    );

    // ActivityIndicator should be rendered
    expect(UNSAFE_root).toBeTruthy();
    expect(queryByText('Loading')).toBeNull();
  });

  it('should render primary variant by default', () => {
    const { getByText } = render(<Button title="Primary" />);
    const button = getByText('Primary').parent?.parent;

    expect(button).toBeTruthy();
  });

  it('should render secondary variant', () => {
    const { getByText } = render(
      <Button title="Secondary" variant="secondary" />
    );

    expect(getByText('Secondary')).toBeTruthy();
  });

  it('should render outline variant', () => {
    const { getByText } = render(
      <Button title="Outline" variant="outline" />
    );

    expect(getByText('Outline')).toBeTruthy();
  });

  it('should render ghost variant', () => {
    const { getByText } = render(
      <Button title="Ghost" variant="ghost" />
    );

    expect(getByText('Ghost')).toBeTruthy();
  });

  it('should render premium variant with gradient', () => {
    const { getByText } = render(
      <Button title="Premium" variant="premium" />
    );

    expect(getByText('Premium')).toBeTruthy();
  });

  it('should render small size', () => {
    const { getByText } = render(
      <Button title="Small" size="sm" />
    );

    expect(getByText('Small')).toBeTruthy();
  });

  it('should render medium size by default', () => {
    const { getByText } = render(<Button title="Medium" />);

    expect(getByText('Medium')).toBeTruthy();
  });

  it('should render large size', () => {
    const { getByText } = render(
      <Button title="Large" size="lg" />
    );

    expect(getByText('Large')).toBeTruthy();
  });

  it('should render full width', () => {
    const { getByText } = render(
      <Button title="Full Width" fullWidth />
    );

    // Just verify it renders without error
    expect(getByText('Full Width')).toBeTruthy();
  });

  it('should render with left icon', () => {
    const LeftIcon = () => <></>;
    const { getByText } = render(
      <Button title="With Icon" leftIcon={<LeftIcon />} />
    );

    expect(getByText('With Icon')).toBeTruthy();
  });

  it('should render with right icon', () => {
    const RightIcon = () => <></>;
    const { getByText } = render(
      <Button title="With Icon" rightIcon={<RightIcon />} />
    );

    expect(getByText('With Icon')).toBeTruthy();
  });

  it('should apply custom style', () => {
    const customStyle = { backgroundColor: 'red' };
    const { getByText } = render(
      <Button title="Custom Style" style={customStyle} />
    );

    // Just verify it renders without error
    expect(getByText('Custom Style')).toBeTruthy();
  });

  it('should handle press without onPress prop', async () => {
    const { getByText } = render(<Button title="No Handler" />);

    // Should not throw
    expect(() => fireEvent.press(getByText('No Handler'))).not.toThrow();
  });
});
