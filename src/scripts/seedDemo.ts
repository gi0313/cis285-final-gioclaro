import 'dotenv/config'
import { prisma } from '@/lib/prisma'

const groupId = 'final-demo'

const participants = [
  { id: 'final-demo-p1', name: 'Alex' },
  { id: 'final-demo-p2', name: 'Blair' },
  { id: 'final-demo-p3', name: 'Casey' },
]

const expenses = [
  {
    id: 'final-demo-expense-1',
    title: 'Group dinner',
    amount: 7800,
    paidById: 'final-demo-p1',
    expenseDate: new Date('2026-12-01T00:00:00.000Z'),
    paidFor: participants.map(({ id }) => id),
  },
  {
    id: 'final-demo-expense-2',
    title: 'Taxi',
    amount: 2400,
    paidById: 'final-demo-p2',
    expenseDate: new Date('2026-12-02T00:00:00.000Z'),
    paidFor: ['final-demo-p1', 'final-demo-p2'],
  },
  {
    id: 'final-demo-expense-3',
    title: 'Museum tickets',
    amount: 3600,
    paidById: 'final-demo-p3',
    expenseDate: new Date('2026-12-03T00:00:00.000Z'),
    paidFor: participants.map(({ id }) => id),
  },
]

async function main() {
  await prisma.$transaction(async (transaction) => {
    await transaction.group.upsert({
      where: { id: groupId },
      create: {
        id: groupId,
        name: 'Final demo group',
        currency: '$',
        currencyCode: 'USD',
        isClosed: true,
      },
      update: {
        name: 'Final demo group',
        currency: '$',
        currencyCode: 'USD',
        isClosed: true,
      },
    })

    for (const participant of participants) {
      await transaction.participant.upsert({
        where: { id: participant.id },
        create: { ...participant, groupId },
        update: { ...participant, groupId },
      })
    }

    for (const expense of expenses) {
      const { paidFor, ...expenseData } = expense
      await transaction.expense.upsert({
        where: { id: expense.id },
        create: {
          ...expenseData,
          groupId,
          categoryId: 0,
          isReimbursement: false,
          paidFor: {
            createMany: {
              data: paidFor.map((participantId) => ({
                participantId,
                shares: 1,
              })),
            },
          },
        },
        update: {
          ...expenseData,
          groupId,
          categoryId: 0,
          isReimbursement: false,
        },
      })

      await transaction.expensePaidFor.deleteMany({
        where: { expenseId: expense.id },
      })
      await transaction.expensePaidFor.createMany({
        data: paidFor.map((participantId) => ({
          expenseId: expense.id,
          participantId,
          shares: 1,
        })),
      })
    }
  })

  console.log('Seeded closed demo group: /groups/final-demo')
}

main()
  .catch((error: unknown) => {
    console.error('Failed to seed demo group:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
