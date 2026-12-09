import {
  createExpense,
  deleteExpense,
  getGroup,
  updateExpense,
} from '../../../../lib/api'
import { groupExpensesRouter } from './index'

jest.mock('superjson', () => ({
  __esModule: true,
  default: {
    registerCustom: jest.fn(),
    serialize: (value: unknown) => value,
    deserialize: (value: unknown) => value,
  },
}))

jest.mock('../../../../lib/api', () => ({
  createExpense: jest.fn(),
  deleteExpense: jest.fn(),
  getExpense: jest.fn(),
  getGroup: jest.fn(),
  getGroupExpenses: jest.fn(),
  updateExpense: jest.fn(),
}))

const expenseFormValues = {
  expenseDate: new Date('2026-12-09T00:00:00.000Z'),
  title: 'Test expense',
  amount: 1000,
  paidBy: 'participant-1',
  paidFor: [{ participant: 'participant-1', shares: 1 }],
  saveDefaultSplittingOptions: false,
  isReimbursement: false,
}

describe('expense procedures for closed groups', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.mocked(getGroup).mockResolvedValue({
      id: 'group-1',
      isClosed: true,
      participants: [],
    } as never)
  })

  it('rejects expense creation before calling the create operation', async () => {
    const caller = groupExpensesRouter.createCaller({})

    await expect(
      caller.create({
        groupId: 'group-1',
        expenseFormValues,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(createExpense).not.toHaveBeenCalled()
  })

  it('rejects expense edits before calling the update operation', async () => {
    const caller = groupExpensesRouter.createCaller({})

    await expect(
      caller.update({
        groupId: 'group-1',
        expenseId: 'expense-1',
        expenseFormValues,
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(updateExpense).not.toHaveBeenCalled()
  })

  it('rejects expense deletion before calling the delete operation', async () => {
    const caller = groupExpensesRouter.createCaller({})

    await expect(
      caller.delete({
        groupId: 'group-1',
        expenseId: 'expense-1',
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN' })

    expect(deleteExpense).not.toHaveBeenCalled()
  })
})
