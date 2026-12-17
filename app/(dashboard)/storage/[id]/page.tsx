'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    useStorageProfile,
    useSetDefaultProfile,
    useDisconnectProfile,
    useReauthenticateGoogleDrive,
    useOAuthCredentials,
} from '@/hooks/useStorageProfiles'
import { LoadingState } from '@/components/shared'
import {
    StorageProfileHeader,
    StorageProfileInfoCard,
    StorageDetailsCard,
    StorageActionsCard,
    StorageErrorState,
} from '@/components/storage'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, ExternalLink, Loader2 } from 'lucide-react'
import { StorageHealthStatus, StorageProviderType } from '@/types/enums'

export default function StorageDetailPage() {
    const params = useParams()
    const router = useRouter()
    const profileId = Number(params.id)

    const { data: profile, isLoading, error } = useStorageProfile(profileId)
    const { data: oauthCredentials } = useOAuthCredentials()
    const setDefaultMutation = useSetDefaultProfile()
    const disconnectMutation = useDisconnectProfile()
    const reauthenticateMutation = useReauthenticateGoogleDrive()
    const [selectedCredentialId, setSelectedCredentialId] = useState<number | undefined>(undefined)

    useEffect(() => {
        if (!profile) return
        if (profile.oauthCredentialId) {
            setSelectedCredentialId((prev) => prev ?? profile.oauthCredentialId ?? undefined)
        } else if (oauthCredentials && oauthCredentials.length > 0) {
            setSelectedCredentialId((prev) => prev ?? oauthCredentials[oauthCredentials.length - 1].id)
        }
    }, [profile, oauthCredentials])

    const handleSetDefault = () => {
        if (!profile || profile.isDefault) return
        setDefaultMutation.mutate(profile.id)
    }

    const handleDisconnect = () => {
        if (!profile) return
        disconnectMutation.mutate(profile.id, {
            onSuccess: () => {
                router.push('/storage')
            },
        })
    }

    const handleReauthenticate = () => {
        if (!profile) return
        reauthenticateMutation.mutate({
            profileId: profile.id,
            credentialId: selectedCredentialId,
        })
    }

    if (isLoading) {
        return <LoadingState message="Loading storage profile..." />
    }

    if (error || !profile) {
        return <StorageErrorState error={error} />
    }

    const isGoogleDrive = profile.providerType === StorageProviderType.GoogleDrive
    const needsReauth = isGoogleDrive && (
        profile.needsReauth ||
        !profile.isConfigured ||
        profile.healthStatus === StorageHealthStatus.Unhealthy
    )

    return (
        <div className="space-y-8 max-w-3xl">
            {/* Header */}
            <StorageProfileHeader profile={profile} />

            {/* Re-authentication Warning Banner */}
            {needsReauth && (
                <Card className="border-danger/50 bg-danger/5">
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="h-5 w-5 text-danger shrink-0" />
                            <div>
                                <p className="font-medium text-danger">Reconnect Required</p>
                                <p className="text-sm text-muted-foreground">
                                    {profile.healthMessage || 'Your Google Drive refresh token has expired or been revoked. Reconnect to continue syncing files.'}
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="default"
                            className="shrink-0 bg-danger hover:bg-danger/90 text-danger-foreground"
                            onClick={handleReauthenticate}
                            disabled={reauthenticateMutation.isPending}
                        >
                            {reauthenticateMutation.isPending ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <ExternalLink className="mr-2 h-4 w-4" />
                            )}
                            Reconnect
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Profile Card */}
            <StorageProfileInfoCard profile={profile} />

            {/* Details */}
            <StorageDetailsCard profile={profile} />

            {/* Actions */}
            <StorageActionsCard
                profile={profile}
                oauthCredentials={oauthCredentials}
                selectedCredentialId={selectedCredentialId}
                onSelectCredentialId={setSelectedCredentialId}
                onSetDefault={handleSetDefault}
                onDisconnect={handleDisconnect}
                onReauthenticate={handleReauthenticate}
                isSettingDefault={setDefaultMutation.isPending}
                isDisconnecting={disconnectMutation.isPending}
                isReauthenticating={reauthenticateMutation.isPending}
            />
        </div>
    )
}
