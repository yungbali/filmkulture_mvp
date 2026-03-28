/**
 * usePayments Hook Tests
 */

import { renderHook } from '@testing-library/react-native';
import { useQuery, useMutation, useAction } from 'convex/react';
import {
  usePaymentHistory,
  useCreatorEarnings,
  useEarningsByContent,
  useInitializePayment,
  useVerifyPayment,
  usePaymentFlow,
} from '../../hooks/usePayments';

jest.mock('convex/react');

describe('usePayments hooks', () => {
  const mockUseQuery = useQuery as jest.MockedFunction<typeof useQuery>;
  const mockUseMutation = useMutation as jest.MockedFunction<typeof useMutation>;
  const mockUseAction = useAction as jest.MockedFunction<typeof useAction>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('usePaymentHistory', () => {
    it('should return payment history', () => {
      const mockPayments = [
        { id: '1', amountKobo: 50000, status: 'success' },
        { id: '2', amountKobo: 30000, status: 'success' },
      ];
      mockUseQuery.mockReturnValue(mockPayments);

      const { result } = renderHook(() => usePaymentHistory(10));

      expect(result.current).toEqual(mockPayments);
      expect(mockUseQuery).toHaveBeenCalled();
    });
  });

  describe('useCreatorEarnings', () => {
    it('should return creator earnings summary', () => {
      const mockEarnings = {
        totalEarnings: 1000000,
        pendingPayout: 400000,
        completedPayouts: 600000,
      };
      mockUseQuery.mockReturnValue(mockEarnings);

      const { result } = renderHook(() => useCreatorEarnings());

      expect(result.current).toEqual(mockEarnings);
    });
  });

  describe('useEarningsByContent', () => {
    it('should return earnings breakdown by content', () => {
      const mockBreakdown = [
        { contentId: '1', contentTitle: 'Film 1', earnings: 500000 },
        { contentId: '2', contentTitle: 'Film 2', earnings: 300000 },
      ];
      mockUseQuery.mockReturnValue(mockBreakdown);

      const { result } = renderHook(() => useEarningsByContent());

      expect(result.current).toEqual(mockBreakdown);
    });
  });

  describe('useInitializePayment', () => {
    it('should return initialize payment mutation', () => {
      const mockMutation = jest.fn() as any;
      mockUseMutation.mockReturnValue(mockMutation);

      const { result } = renderHook(() => useInitializePayment());

      expect(result.current).toBe(mockMutation);
    });
  });

  describe('useVerifyPayment', () => {
    it('should return verify payment action', () => {
      const mockAction = jest.fn();
      mockUseAction.mockReturnValue(mockAction);

      const { result } = renderHook(() => useVerifyPayment());

      expect(result.current).toBe(mockAction);
    });
  });

  describe('usePaymentFlow', () => {
    it('should provide complete payment flow functions', () => {
      const mockInitialize = jest.fn().mockResolvedValue({ success: true }) as any;
      const mockVerify = jest.fn().mockResolvedValue({ success: true }) as any;

      mockUseMutation.mockReturnValue(mockInitialize);
      mockUseAction.mockReturnValue(mockVerify);

      const { result } = renderHook(() => usePaymentFlow());

      expect(result.current).toHaveProperty('startPayment');
      expect(result.current).toHaveProperty('completePayment');
      expect(typeof result.current.startPayment).toBe('function');
      expect(typeof result.current.completePayment).toBe('function');
    });

    it('should handle payment initialization', async () => {
      const mockInitialize = jest.fn().mockResolvedValue({ paymentId: '123' }) as any;
      mockUseMutation.mockReturnValue(mockInitialize);
      mockUseAction.mockReturnValue(jest.fn() as any);

      const { result } = renderHook(() => usePaymentFlow());

      const paymentResult = await result.current.startPayment(
        'content123' as any,
        'ref_12345'
      );

      expect(mockInitialize).toHaveBeenCalledWith({
        contentId: 'content123',
        paystackReference: 'ref_12345',
      });
      expect(paymentResult).toEqual({ paymentId: '123' });
    });

    it('should handle payment verification', async () => {
      const mockVerify = jest.fn().mockResolvedValue({ success: true }) as any;
      mockUseMutation.mockReturnValue(jest.fn() as any);
      mockUseAction.mockReturnValue(mockVerify);

      const { result } = renderHook(() => usePaymentFlow());

      const verifyResult = await result.current.completePayment('ref_12345');

      expect(mockVerify).toHaveBeenCalledWith({ reference: 'ref_12345' });
      expect(verifyResult).toEqual({ success: true });
    });
  });
});
