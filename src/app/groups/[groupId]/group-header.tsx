'use client'

import { GroupTabs } from '@/app/groups/[groupId]/group-tabs'
import { ShareButton } from '@/app/groups/[groupId]/share-button'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useToast } from '@/components/ui/use-toast'
import { trpc } from '@/trpc/client'
import { Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useCurrentGroup } from './current-group-context'

export const GroupHeader = () => {
  const { isLoading, groupId, group } = useCurrentGroup()
  const t = useTranslations('GroupStatus')
  const { toast } = useToast()
  const utils = trpc.useUtils()
  const { mutateAsync, isPending } = trpc.groups.setClosed.useMutation()

  const setClosed = async () => {
    if (!group) return

    try {
      await mutateAsync({ groupId, isClosed: !group.isClosed })
      await utils.groups.get.invalidate({ groupId })
    } catch {
      toast({
        title: t('updateErrorTitle'),
        description: t('updateErrorDescription'),
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="flex flex-col justify-between gap-3">
      <h1 className="font-bold text-2xl">
        <Link href={`/groups/${groupId}`}>
          {isLoading ? (
            <Skeleton className="mt-1.5 mb-1.5 h-5 w-32" />
          ) : (
            <div className="flex">{group.name}</div>
          )}
        </Link>
      </h1>

      <div className="flex gap-2 justify-between">
        <GroupTabs groupId={groupId} />
        {group && (
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={setClosed} disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {group.isClosed ? t('reopen') : t('close')}
            </Button>
            <ShareButton group={group} />
          </div>
        )}
      </div>
    </div>
  )
}
