import { Alert, Linking } from 'react-native';

export interface PermissionResponseLike {
    status: string; // 'granted' | 'denied' | 'undetermined'
    canAskAgain: boolean;
}

interface PermissionFns {
    get: () => Promise<PermissionResponseLike>;
    request: () => Promise<PermissionResponseLike>;
}

export async function ensurePermission(
    fns: PermissionFns,
    resource: string,
    fallbackHint?: string
): Promise<boolean> {
    let permission = await fns.get();
    console.log(`[Permisos] ${resource} (inicial):`, permission);

    if (permission.status !== 'granted') {
        permission = await fns.request();
        console.log(`[Permisos] ${resource} (tras pedir):`, permission);
    }

    if (permission.status === 'granted') return true;

    const hint = fallbackHint ? `\n\n${fallbackHint}` : '';

    if (permission.canAskAgain) {
        // Denegado, pero se puede volver a pedir
        Alert.alert(
            `Sin acceso a ${resource}`,
            `No diste el permiso. Podés volver a intentarlo cuando quieras.${hint}`,
            [{ text: 'Entendido', style: 'cancel' }]
        );
    } else {
        // Bloqueado: solo se arregla desde Ajustes
        Alert.alert(
            `Permiso de ${resource} bloqueado`,
            `Para usar esta función habilitalo en Ajustes > Permisos.${hint}`,
            [
                { text: 'Ahora no', style: 'cancel' },
                { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
            ]
        );
    }
    return false;
}