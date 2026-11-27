import type { SalesChannel } from './mockAnalytics'

export type TransactionStatus = 'Completed' | 'Pending' | 'Cancelled'

export type PaymentMethod = 'Visa' | 'Mastercard' | 'PayPal' | 'Apple Pay' | 'Amex'
export type TransactionChannel = SalesChannel['name']

export interface Transaction {
  orderId: string
  customer: string
  date: string
  channel: TransactionChannel
  amount: number
  paymentMethod: PaymentMethod
  status: TransactionStatus
}

export const mockTransactions: Transaction[] = [
  { orderId: 'ORD-2847', customer: 'Olivia Chen', date: '2026-10-24', channel: 'Online store', amount: 184.5, paymentMethod: 'Visa', status: 'Completed' },
  { orderId: 'ORD-2846', customer: 'Marcus Johnson', date: '2026-10-24', channel: 'Marketplace', amount: 72.0, paymentMethod: 'PayPal', status: 'Pending' },
  { orderId: 'ORD-2845', customer: 'Amara Okafor', date: '2026-10-23', channel: 'Online store', amount: 329.99, paymentMethod: 'Mastercard', status: 'Completed' },
  { orderId: 'ORD-2844', customer: 'Ethan Williams', date: '2026-10-23', channel: 'Social commerce', amount: 48.25, paymentMethod: 'Apple Pay', status: 'Cancelled' },
  { orderId: 'ORD-2843', customer: 'Sofia Martinez', date: '2026-10-22', channel: 'Online store', amount: 126.8, paymentMethod: 'Visa', status: 'Completed' },
  { orderId: 'ORD-2842', customer: 'Noah Patel', date: '2026-10-22', channel: 'Marketplace', amount: 215.0, paymentMethod: 'Amex', status: 'Pending' },
  { orderId: 'ORD-2841', customer: 'Ava Thompson', date: '2026-10-21', channel: 'Social commerce', amount: 89.95, paymentMethod: 'Mastercard', status: 'Completed' },
  { orderId: 'ORD-2840', customer: 'Leo Kim', date: '2026-10-20', channel: 'Online store', amount: 412.4, paymentMethod: 'PayPal', status: 'Completed' },
  { orderId: 'ORD-2839', customer: 'Isabella Brown', date: '2026-10-19', channel: 'Marketplace', amount: 54.5, paymentMethod: 'Visa', status: 'Cancelled' },
  { orderId: 'ORD-2838', customer: 'Mason Rivera', date: '2026-10-18', channel: 'Online store', amount: 167.25, paymentMethod: 'Apple Pay', status: 'Completed' },
  { orderId: 'ORD-2837', customer: 'Mia Wilson', date: '2026-10-17', channel: 'Social commerce', amount: 98.0, paymentMethod: 'Mastercard', status: 'Pending' },
  { orderId: 'ORD-2836', customer: 'James Anderson', date: '2026-10-16', channel: 'Online store', amount: 256.75, paymentMethod: 'Amex', status: 'Completed' },
  { orderId: 'ORD-2835', customer: 'Olivia Chen', date: '2026-10-12', channel: 'Online store', amount: 95.0, paymentMethod: 'Visa', status: 'Completed' },
  { orderId: 'ORD-2834', customer: 'Marcus Johnson', date: '2026-10-10', channel: 'Marketplace', amount: 120.0, paymentMethod: 'PayPal', status: 'Completed' },
  { orderId: 'ORD-2833', customer: 'Amara Okafor', date: '2026-10-08', channel: 'Online store', amount: 89.0, paymentMethod: 'Mastercard', status: 'Completed' },
  { orderId: 'ORD-2832', customer: 'Sofia Martinez', date: '2026-10-06', channel: 'Online store', amount: 76.0, paymentMethod: 'Visa', status: 'Completed' },
  { orderId: 'ORD-2831', customer: 'Noah Patel', date: '2026-10-04', channel: 'Marketplace', amount: 64.0, paymentMethod: 'Amex', status: 'Completed' },
  { orderId: 'ORD-2830', customer: 'Leo Kim', date: '2026-10-02', channel: 'Online store', amount: 150.0, paymentMethod: 'PayPal', status: 'Completed' },
  { orderId: 'ORD-2829', customer: 'James Anderson', date: '2026-09-29', channel: 'Online store', amount: 110.0, paymentMethod: 'Amex', status: 'Completed' },
]
