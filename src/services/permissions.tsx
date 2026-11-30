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
    console.log(`[Permisos] ${resource} (inicial):`, permission);

    if (permission.status !== 'granted') {
        permission = await fns.request();
        console.log(`[Permisos] ${resource} (tras pedir):`, permission);
    }

    if (permission.status === 'granted') return true;

    Alert.alert(
        `Permiso de ${resource} denegado`,
        permission.canAskAgain
            ? `Necesitamos acceso a ${resource} para usar esta función. Tocá "Tomar foto" de nuevo y aceptá el permiso.`
            : `El permiso de ${resource} está bloqueado. Abrí Ajustes > Permisos y elegí "Permitir solo mientras se usa la app".`,
        [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        ]
    );
    return false;
}