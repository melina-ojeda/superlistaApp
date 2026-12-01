# 🛒 SuperListaApp

Aplicación móvil para gestionar una lista de compras, desarrollada con **React Native**, **Expo** y **TypeScript**. Permite registrarse, iniciar sesión, agregar y marcar productos como comprados, ver status de la lista y programar recordatorios con notificaciones locales. Todos los datos se guardan en el dispositivo.

> **Video demo parcial 1:** https://youtu.be/vkXPhjsLLko
> **Video demo parcial 2:** https://www.youtube.com/shorts/tFVddln7RbM

---

## Funcionalidades - Parcial 1 

- **Registro e inicio de sesión** con usuario y contraseña guardados localmente.
- **Lista de compras** con alta, baja y marcado de productos como comprados.
- **Limpieza rápida** de todos los productos comprados con un solo botón.
- **Status bar** con el total, los pendientes y los comprados.
- **Recordatorios** con notificaciones locales programadas por tiempo en segundos.
- **Persistencia de datos:** la información sigue disponible al cerrar y volver a abrir la app.
- **Manejo de permisos** de notificaciones, con acceso directo a los ajustes del dispositivo.

## Funcionalidades - Parcial 2

- **Permisos y acceso a recursos del dispositivo** se manejan los 3 estados de permiso, si el mismo es rechazado se observa una alerta notificandolo.
- **Cámara y galería** utilizando expo-image-picker para tomar una foto o elegir una de la galería. La misma se copia a un directorio estable (expo-file-system) para que no se pierda cuando se limpia el caché.
- **Ubicación GPS** se obtiene la ubicación actual con direccion aproximada o coordenadas como respaldo. 
- **Contactos**, se elige un contacto desde el dispositivo.
- **Calendario** con expo-calendar para crear evento en el calendario del dispositivo vinculado a un producto. 
- **Estado global con Zustand** para que la lista de productos viva en un store con acciones para agregar, actualizar, eliminar y limpiar los productos comprados.


## Estructura del proyecto

```
.
├── App.tsx                        # Configuración de la navegación
├── types.ts                       # Tipos e interfaces
└── src/
    ├── screens/
    │   ├── LoginScreen.tsx        # Inicio de sesión
    │   ├── RegistryScreen.tsx     # Registro de usuario
    │   ├── HomeScreen.tsx         # Lista de compras (pantalla principal)
    │   └── CreateItemScreen.tsx   # Alta de producto (foto, comercio, proveedor, calendario)
    ├── components/
    │   ├── AddItemButton.tsx      # Botón flotante "+"
    │   ├── StatsBar.tsx           # Estadísticas de la lista
    │   └── ReminderModal.tsx      # Modal para programar recordatorios
    ├── hooks/
    │   └── useNotifications.tsx   # Permisos, programación y persistencia de recordatorios
    ├── services/
    │   ├── device.tsx             # Acceso a cámara, galería, GPS, contactos y calendario
    │   └── permissions.tsx        # Manejo centralizado de permisos
    └── store/
        └── useGroceryStore.tsx    # Store global (Zustand) de la lista de compras
```

---

## Arquitectura

El proyecto separa las responsabilidades en tres capas:

- **Pantallas (`screens`):** orquestan la experiencia del usuario y la navegación.
- **Componentes (`components`):** piezas de interfaz reutilizables que reciben datos y eventos por props.
- **Servicios (`services`):** encapsulan el acceso a recursos del dispositivo.
- **Estados (`store` y `hooks`):** el store de Zustand concentra la lista de compras, el hook `useNotifications` concentra los recordatorios.

### Hooks principales

**`useNotifications`**
Gestiona los recordatorios. Expone `permissionStatus`, `loading`, `requestPermission` y `addReminder`. Se encarga de crear el canal de Android, solicitar permisos, programar la notificación con un disparador por tiempo y guardar el recordatorio en AsyncStorage (`@shopping_reminder`).

## Instalación y ejecución

### Requisitos

- [Node.js](https://nodejs.org/) (versión LTS)
- npm o yarn
- La app **Expo Go** en tu celular, o un emulador de Android / iOS

### Pasos

```bash
# 1. Clonar el repositorio
git clone <https://github.com/melina-ojeda/superlistaApp.git>
cd <nombre-de-la-carpeta>

# 2. Instalar las dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npx expo start
```

Luego escaneá el código QR con Expo Go (Android) o con la cámara (iOS), o presioná `a` para abrir el emulador de Android.

