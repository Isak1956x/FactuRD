// Pantallas (se registran en src/app/)
export { AccountScreen } from './screens/AccountScreen';
export { ChangePasswordScreen } from './screens/ChangePasswordScreen';
export { ForgotPasswordScreen } from './screens/ForgotPasswordScreen';
export { LoginScreen } from './screens/LoginScreen';
export { RegisterScreen } from './screens/RegisterScreen';
export { CompanyScreen } from './screens/CompanyScreen';

// Para el navegador raíz (rutas protegidas)
export { useSessionGuard } from './hooks/useSessionGuard';

// Para otros módulos que necesiten datos del usuario
export { obtenerPerfil } from './services/authService';
export type { Usuario } from './types';
