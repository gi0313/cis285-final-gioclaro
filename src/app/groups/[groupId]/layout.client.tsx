'use client'

import { DeleteGroupNotice } from '@/app/groups/[groupId]/delete-group-notice'
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { trpc } from '@/trpc/client'
import { useTranslations } from 'next-intl'
import { PropsWithChildren, useEffect } from 'react'
import { CurrentGroupProvider } from './current-group-context'
import { GroupHeader } from './group-header'
import { SaveGroupLocally } from './save-recent-group'

export function GroupLayoutClient({
  groupId,
  children,
}: PropsWithChildren<{ groupId: string }>) {
  const { data, isLoading } = trpc.groups.get.useQuery({ groupId })
  const t = useTranslations('Groups.NotFound')
  const tStatus = useTranslations('GroupStatus')
  const { toast } = useToast()

  useEffect(() => {
    if (data && !data.group) {
      toast({
        description: t('text'),
        variant: 'destructive',
      })
    }
  }, [data])

  const props =
    isLoading || !data?.group
      ? { isLoading: true as const, groupId, group: undefined }
      : { isLoading: false as const, groupId, group: data.group }

  if (isLoading) {
    return (
      <CurrentGroupProvider {...props}>
        <GroupHeader />
        {children}
      </CurrentGroupProvider>
    )
  }

  return (
    <CurrentGroupProvider {...props}>
      <GroupHeader />
      {data?.group?.isClosed && (
        <Card role="status" className="my-4 border-amber-500">
          <CardHeader>
            <CardTitle>{tStatus('bannerTitle')}</CardTitle>
            <CardDescription>{tStatus('bannerDescription')}</CardDescription>
          </CardHeader>
        </Card>
      )}
      <DeleteGroupNotice />
      {children}
      <SaveGroupLocally />
    </CurrentGroupProvider>
  )
}
