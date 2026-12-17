'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Star, ExternalLink, Trash2, Loader2, RefreshCw } from 'lucide-react'
import type { OAuthCredential, StorageProfile } from '@/types/storage'
import { getStorageProviderConfig } from './StorageProviderConfig'
import { StorageHealthStatus, StorageProviderType } from '@/types/enums'
import { cn } from '@/lib/utils'

interface StorageActionsCardProps {
    profile: StorageProfile
    oauthCredentials?: OAuthCredential[]
    selectedCredentialId?: number
    onSelectCredentialId?: (credentialId: number | undefined) => void
    onSetDefault?: () => void
    onDisconnect?: () => void
    onReauthenticate?: () => void
    isSettingDefault?: boolean
    isDisconnecting?: boolean
    isReauthenticating?: boolean
}

export function StorageActionsCard({
    profile,
    oauthCredentials,
    selectedCredentialId,
    onSelectCredentialId,
    onSetDefault,
    onDisconnect,
    onReauthenticate,
    isSettingDefault,
    isDisconnecting,
    isReauthenticating,
}: StorageActionsCardProps) {
    const config = getStorageProviderConfig(profile.providerType)
    const isGoogleDrive = profile.providerType === StorageProviderType.GoogleDrive
    const needsReconnect = isGoogleDrive && (
        profile.needsReauth ||
        !profile.isConfigured ||
        profile.healthStatus === StorageHealthStatus.Unhealthy
    )
    const showCredentialSelector = isGoogleDrive &&
        onReauthenticate &&
        oauthCredentials &&
        (oauthCredentials.length > 1 || (!profile.oauthCredentialId && oauthCredentials.length > 0))

    return (
        <Card>
            <CardHeader>
                <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {showCredentialSelector && (
                    <div className="space-y-1.5">
                        <label htmlFor="reauthCredentialId" className="text-xs font-medium text-muted-foreground block">
                            OAuth App Credentials
                        </label>
                        <select
                            id="reauthCredentialId"
                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            value={selectedCredentialId ?? ''}
                            onChange={(e) => onSelectCredentialId?.(e.target.value ? Number(e.target.value) : undefined)}
                            disabled={isReauthenticating}
                        >
                            {oauthCredentials.map((cred) => (
                                <option key={cred.id} value={cred.id}>
                                    {cred.name} ({cred.clientIdMasked})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Re-authenticate button (always available on Google Drive detail page so users can repair or switch OAuth credentials in place) */}
                {isGoogleDrive && onReauthenticate && (
                    <Button
                        variant="outline"
                        className={cn(
                            'w-full justify-start',
                            needsReconnect && 'border-danger text-danger hover:text-danger hover:bg-danger/10'
                        )}
                        onClick={onReauthenticate}
                        disabled={isReauthenticating}
                    >
                        {isReauthenticating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <RefreshCw className="mr-2 h-4 w-4" />
                        )}
                        Reconnect Google Drive
                    </Button>
                )}

                {!profile.isDefault && onSetDefault && (
                    <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={onSetDefault}
                        disabled={isSettingDefault}
                    >
                        {isSettingDefault ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Star className="mr-2 h-4 w-4" />
                        )}
                        Set as Default
                    </Button>
                )}
                <Button variant="outline" className="w-full justify-start" asChild>
                    <a href={config.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open in {config.label}
                    </a>
                </Button>
                {onDisconnect && (
                    <Button
                        variant="outline"
                        className="w-full justify-start text-danger hover:text-danger hover:bg-danger/10"
                        onClick={onDisconnect}
                        disabled={isDisconnecting}
                    >
                        {isDisconnecting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Trash2 className="mr-2 h-4 w-4" />
                        )}
                        Disconnect Profile
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}



