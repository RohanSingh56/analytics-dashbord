import { mockTransactions, type Transaction } from './mockTransactions'

export interface CustomerProfile {
  id: string
  name: string
  email: string
}

export interface CustomerSummary extends CustomerProfile {
  totalOrders: number
  totalSpent: number
  lastPurchaseDate: string
  completedOrders: number
  transactions: Transaction[]
}

export interface CustomerMetrics {
  totalCustomers: number
  newCustomers: number
  returningCustomers: number
  averageLifetimeValue: number
}

export interface CustomerSegment {
  label: string
  count: number
  color: 'teal' | 'blue'
}

export interface PurchaseFrequency {
  label: string
  count: number
}

const customerProfiles: CustomerProfile[] = [
  { id: 'CUS-1001', name: 'Olivia Chen', email: 'olivia.chen@example.com' },
  { id: 'CUS-1002', name: 'Marcus Johnson', email: 'marcus.johnson@example.com' },
  { id: 'CUS-1003', name: 'Amara Okafor', email: 'amara.okafor@example.com' },
  { id: 'CUS-1004', name: 'Ethan Williams', email: 'ethan.williams@example.com' },
  { id: 'CUS-1005', name: 'Sofia Martinez', email: 'sofia.martinez@example.com' },
  { id: 'CUS-1006', name: 'Noah Patel', email: 'noah.patel@example.com' },
  { id: 'CUS-1007', name: 'Ava Thompson', email: 'ava.thompson@example.com' },
  { id: 'CUS-1008', name: 'Leo Kim', email: 'leo.kim@example.com' },
  { id: 'CUS-1009', name: 'Isabella Brown', email: 'isabella.brown@example.com' },
  { id: 'CUS-1010', name: 'Mason Rivera', email: 'mason.rivera@example.com' },
  { id: 'CUS-1011', name: 'Mia Wilson', email: 'mia.wilson@example.com' },
  { id: 'CUS-1012', name: 'James Anderson', email: 'james.anderson@example.com' },
]

export function getCustomerSummaries(): CustomerSummary[] {
  const transactionsByCustomer = new Map<string, Transaction[]>()

  for (const transaction of mockTransactions) {
    const customerTransactions = transactionsByCustomer.get(transaction.customer) ?? []
    customerTransactions.push(transaction)
    transactionsByCustomer.set(transaction.customer, customerTransactions)
  }

  return customerProfiles.map((profile) => {
    const transactions = transactionsByCustomer.get(profile.name)

    if (!transactions?.length) {
      throw new Error(`Customer profile ${profile.id} has no matching transactions`)
    }

    const completedTransactions = transactions.filter((transaction) => transaction.status === 'Completed')
    const lastPurchaseDate = transactions.reduce(
      (latest, transaction) => transaction.date > latest ? transaction.date : latest,
      transactions[0].date,
    )

    return {
      ...profile,
      totalOrders: transactions.length,
      totalSpent: completedTransactions.reduce((total, transaction) => total + transaction.amount, 0),
      lastPurchaseDate,
      completedOrders: completedTransactions.length,
      transactions: [...transactions].sort((first, second) =>
        second.date.localeCompare(first.date) || second.orderId.localeCompare(first.orderId),
      ),
    }
  })
}

export function getCustomerMetrics(customers: readonly CustomerSummary[]): CustomerMetrics {
  const returningCustomers = customers.filter((customer) => customer.totalOrders > 1).length
  const totalSpent = customers.reduce((total, customer) => total + customer.totalSpent, 0)

  return {
    totalCustomers: customers.length,
    newCustomers: customers.length - returningCustomers,
    returningCustomers,
    averageLifetimeValue: customers.length > 0 ? totalSpent / customers.length : 0,
  }
}

export function getCustomerSegments(customers: readonly CustomerSummary[]): CustomerSegment[] {
  const returningCustomers = customers.filter((customer) => customer.totalOrders > 1).length

  return [
    { label: 'New customers', count: customers.length - returningCustomers, color: 'teal' },
    { label: 'Returning customers', count: returningCustomers, color: 'blue' },
  ]
}

export function getPurchaseFrequency(customers: readonly CustomerSummary[]): PurchaseFrequency[] {
  return [
    { label: 'No completed orders', count: customers.filter((customer) => customer.completedOrders === 0).length },
    { label: '1 completed order', count: customers.filter((customer) => customer.completedOrders === 1).length },
    { label: '2 completed orders', count: customers.filter((customer) => customer.completedOrders === 2).length },
    { label: '3+ completed orders', count: customers.filter((customer) => customer.completedOrders >= 3).length },
  ]
}
