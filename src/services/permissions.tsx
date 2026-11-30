import { Alert, Linking } from 'react-native';

export interface PermissionResponseLike {
    status: string; // 'granted' | 'denied' | 'undetermined'
    canAskAgain: boolean;
}

interface PermissionFns {
    get: () => Promise<PermissionResponseLike>;
    request: () => Promise<PermissionResponseLike>;
}

/**
 * Maneja los 3 estados: concedido, pendiente (undetermined -> se solicita)
 * y denegado (mensaje claro + acceso a Ajustes).
 */
export async function ensurePermission(fns: PermissionFns, resource: string): Promise<boolean> {
    let permission = await fns.get();

    if (permission.status !== 'granted' && permission.canAskAgain) {
        permission = await fns.request();
    }

    if (permission.status === 'granted') return true;

    Alert.alert(
        `Permiso de ${resource} denegado`,
        permission.canAskAgain
            ? `Necesitamos acceso a ${resource} para usar esta función. Probá de nuevo y aceptá el permiso.`
            : `El permiso de ${resource} fue rechazado. Habilitalo manualmente desde los Ajustes del dispositivo.`,
        [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        ]
    );
    return false;
}