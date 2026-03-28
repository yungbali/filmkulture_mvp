/**
 * Film Kulture Payment Hooks
 * 
 * React hooks for payments and earnings.
 */

import { useQuery, useMutation, useAction } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Id } from '../../convex/_generated/dataModel';

/**
 * Get user's payment history
 */
export function usePaymentHistory(limit?: number) {
  return useQuery(api.payments.getUserPayments, { limit });
}

/**
 * Get creator earnings summary
 */
export function useCreatorEarnings() {
  return useQuery(api.payments.getCreatorEarnings);
}

/**
 * Get earnings breakdown by content
 */
export function useEarningsByContent() {
  return useQuery(api.payments.getEarningsByContent);
}

/**
 * Initialize payment mutation
 */
export function useInitializePayment() {
  return useMutation(api.payments.initializePayment);
}

/**
 * Verify payment action
 */
export function useVerifyPayment() {
  return useAction(api.payments.verifyPayment);
}

/**
 * Custom hook for handling the full payment flow
 */
export function usePaymentFlow() {
  const initializePayment = useInitializePayment();
  const verifyPayment = useVerifyPayment();

  const startPayment = async (
    contentId: Id<'content'>,
    paystackReference: string
  ) => {
    // Initialize payment in Convex
    const result = await initializePayment({ contentId, paystackReference });
    return result;
  };

  const completePayment = async (reference: string) => {
    // Verify with Paystack and complete in Convex
    const result = await verifyPayment({ reference });
    return result;
  };

  return {
    startPayment,
    completePayment,
  };
}
