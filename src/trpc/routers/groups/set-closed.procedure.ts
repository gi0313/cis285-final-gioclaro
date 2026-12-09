import { getGroup, setGroupClosed } from '@/lib/api'
import { groupClosedSchema } from '@/lib/schemas'
import { baseProcedure } from '@/trpc/init'
import { TRPCError } from '@trpc/server'

export const setClosedProcedure = baseProcedure
  .input(groupClosedSchema)
  .mutation(async ({ input: { groupId, isClosed } }) => {
    const group = await getGroup(groupId)
    if (!group) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'Group not found.',
      })
    }

    return setGroupClosed(groupId, isClosed)
  })
