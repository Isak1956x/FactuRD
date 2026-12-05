import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  AppCard,
  EmptyState,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { useAuth } from '@/hooks';
import { navigateTo, ROUTES } from '@/navigation';
import { api, DASHBOARD_API_PATHS, isApiClientError } from '@/services';
import { colors, radius, spacing, typography } from '@/theme';
import { formatCount, formatCurrencyDOP } from '@/utils';
import { QuickActionCard, StatCard } from '../components';
import type {
  DashboardSummary,
  EstadisticasApiResponse,
  FacturaApiItem,
  FacturasListApiResponse,
  RecentInvoicePreview,
} from '../types';

/**
 * Datos de demostración cuando el usuario aún no ha iniciado sesión.
 */
const DEMO_SUMMARY: DashboardSummary = {
  totalInvoices: 0,
  issuedInvoices: 0,
  pendingInvoices: 0,
  totalBilledAmount: 0,
  isDemoData: true,
};

function mapFacturaToPreview(item: FacturaApiItem): RecentInvoicePreview {
  const reference = item.ecf ?? item.numero_ecf ?? `#${String(item.id)}`;
  const clientName =
    item.razon_social_receptor ?? item.cliente_nombre ?? 'Consumidor final';
  const total = Number(item.total ?? item.monto_total ?? 0);
  const statusLabel = item.estado_dgii ?? item.estado ?? 'Emitida';

  return {
    id: String(item.id),
    reference,
    clientName,
    total,
    statusLabel,
  };
}

/**
 * Pantalla principal Dashboard (Módulo del Capitán).
 */
export function DashboardScreen() {
  const { isAuthenticated, user } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary>(DEMO_SUMMARY);
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoicePreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (asRefresh = false) => {
      if (!isAuthenticated) {
        setSummary(DEMO_SUMMARY);
        setRecentInvoices([]);
        setError(null);
        return;
      }

      if (asRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const [statsRes, invoicesRes] = await Promise.all([
          api.get<EstadisticasApiResponse>(DASHBOARD_API_PATHS.STATISTICS),
          api.get<FacturasListApiResponse>(DASHBOARD_API_PATHS.INVOICES, {
            params: { pagina: 1, por_pagina: 5 },
          }),
        ]);

        const porEstado = statsRes.por_estado ?? {};
        const issuedCount =
          (porEstado.aceptado ?? 0) + (porEstado.aceptado_obs ?? 0);
        const pendingCount = porEstado.enviado ?? 0;

        setSummary({
          totalInvoices: statsRes.resumen?.facturas ?? 0,
          issuedInvoices: issuedCount,
          pendingInvoices: pendingCount,
          totalBilledAmount: Number(statsRes.resumen?.total ?? 0),
          isDemoData: false,
        });

        const list = Array.isArray(invoicesRes.facturas)
          ? invoicesRes.facturas.map(mapFacturaToPreview)
          : [];
        setRecentInvoices(list);
      } catch (err) {
        if (isApiClientError(err)) {
          setError(err.message);
        } else {
          setError('No se pudo actualizar el resumen del dashboard.');
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [isAuthenticated],
  );

  useEffect(() => {
    let isMounted = true;

    const hydrateDashboard = async () => {
      if (!isAuthenticated) {
        if (isMounted) {
          setSummary(DEMO_SUMMARY);
          setRecentInvoices([]);
          setError(null);
        }
        return;
      }

      try {
        const [statsRes, invoicesRes] = await Promise.all([
          api.get<EstadisticasApiResponse>(DASHBOARD_API_PATHS.STATISTICS),
          api.get<FacturasListApiResponse>(DASHBOARD_API_PATHS.INVOICES, {
            params: { pagina: 1, por_pagina: 5 },
          }),
        ]);

        if (!isMounted) {
          return;
        }

        const porEstado = statsRes.por_estado ?? {};
        const issuedCount =
          (porEstado.aceptado ?? 0) + (porEstado.aceptado_obs ?? 0);
        const pendingCount = porEstado.enviado ?? 0;

        setSummary({
          totalInvoices: statsRes.resumen?.facturas ?? 0,
          issuedInvoices: issuedCount,
          pendingInvoices: pendingCount,
          totalBilledAmount: Number(statsRes.resumen?.total ?? 0),
          isDemoData: false,
        });

        const list = Array.isArray(invoicesRes.facturas)
          ? invoicesRes.facturas.map(mapFacturaToPreview)
          : [];
        setRecentInvoices(list);
      } catch (err) {
        if (!isMounted) {
          return;
        }
        if (isApiClientError(err)) {
          setError(err.message);
        } else {
          setError('No se pudo actualizar el resumen del dashboard.');
        }
      }
    };

    void hydrateDashboard();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const greetingName = user?.name ? `¡Hola, ${user.name}!` : '¡Hola!';

  return (
    <Screen
      scrollable
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => void loadDashboard(true)}
          tintColor={colors.primary}
        />
      }>
      {/* Encabezado principal */}
      <AppCard variant="navy" style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="document-text" size={20} color={colors.white} />
            </View>
            <View>
              <Text style={styles.brandName}>FactuRD</Text>
              <Text style={styles.brandSlogan}>Tu facturación, más fácil.</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ir a perfil y cuenta"
            onPress={() => navigateTo(ROUTES.ACCOUNT)}
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}>
            <Ionicons
              name={isAuthenticated ? 'person' : 'person-outline'}
              size={20}
              color={colors.white}
            />
          </Pressable>
        </View>

        <View style={styles.greetingBlock}>
          <Text style={styles.greetingTitle}>{greetingName}</Text>
          <Text style={styles.greetingSubtitle}>Bienvenido a FactuRD</Text>
        </View>

        <View style={styles.sessionBadgeRow}>
          <View
            style={[
              styles.sessionPill,
              isAuthenticated ? styles.sessionPillActive : styles.sessionPillPending,
            ]}>
            <View
              style={[
                styles.sessionDot,
                { backgroundColor: isAuthenticated ? colors.accent : colors.warning },
              ]}
            />
            <Text style={styles.sessionPillText}>
              {isAuthenticated ? 'Sesión activa' : 'Modo base · Sin sesión iniciada'}
            </Text>
          </View>
        </View>
      </AppCard>

      {error ? (
        <ErrorMessage
          message={error}
          onRetry={() => void loadDashboard(false)}
          style={styles.sectionSpacing}
        />
      ) : null}

      {/* Resumen de indicadores */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Resumen</Text>
        {summary.isDemoData ? (
          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO · Swagger pendiente</Text>
          </View>
        ) : null}
      </View>

      {summary.isDemoData ? (
        <Text style={styles.demoNotice}>
          Valores de demostración para validar la interfaz. Se conectarán a la API al confirmar el endpoint en Swagger.
        </Text>
      ) : null}

      {isLoading ? (
        <Loading message="Cargando resumen..." />
      ) : (
        <View style={styles.grid}>
          <StatCard
            label="Total de facturas"
            value={formatCount(summary.totalInvoices)}
            iconName="documents-outline"
            tone="primary"
          />
          <StatCard
            label="Facturas emitidas"
            value={formatCount(summary.issuedInvoices)}
            iconName="checkmark-done-outline"
            tone="success"
          />
          <StatCard
            label="Facturas pendientes"
            value={formatCount(summary.pendingInvoices)}
            iconName="time-outline"
            tone="warning"
          />
          <StatCard
            label="Total facturado"
            value={formatCurrencyDOP(summary.totalBilledAmount)}
            iconName="cash-outline"
            tone="accent"
          />
        </View>
      )}

      {/* Accesos rápidos */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Accesos rápidos</Text>
      </View>

      <View style={styles.grid}>
        <QuickActionCard
          title="Nueva factura"
          subtitle="Emitir comprobante"
          iconName="add-circle-outline"
          accentColor={colors.primary}
          accentBackground={colors.primarySoft}
          onPress={() => navigateTo(ROUTES.INVOICES)}
        />
        <QuickActionCard
          title="Clientes"
          subtitle="Gestionar directorio"
          iconName="people-outline"
          accentColor={colors.accent}
          accentBackground={colors.accentSoft}
          onPress={() => navigateTo(ROUTES.CLIENTS_PRODUCTS)}
        />
        <QuickActionCard
          title="Productos"
          subtitle="Catálogo y precios"
          iconName="cube-outline"
          accentColor={colors.navy}
          accentBackground={colors.navySoft}
          onPress={() => navigateTo(ROUTES.CLIENTS_PRODUCTS)}
        />
        <QuickActionCard
          title="Historial"
          subtitle="Consultar estados"
          iconName="receipt-outline"
          accentColor={colors.success}
          accentBackground={colors.successSoft}
          onPress={() => navigateTo(ROUTES.INVOICE_HISTORY)}
        />
      </View>

      {/* Acceso directo a módulos complementarios */}
      <View style={styles.secondaryToolsRow}>
        <AppCard
          onPress={() => navigateTo(ROUTES.CAMERA_NOTES)}
          style={styles.secondaryToolCard}>
          <View style={styles.secondaryToolContent}>
            <Ionicons name="camera-outline" size={20} color={colors.primary} />
            <View style={styles.secondaryToolText}>
              <Text style={styles.secondaryToolTitle}>Cámara y notas</Text>
              <Text style={styles.secondaryToolSubtitle}>Capturas y apuntes</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </View>
        </AppCard>

        <AppCard
          onPress={() => navigateTo(ROUTES.COMMUNITY)}
          style={styles.secondaryToolCard}>
          <View style={styles.secondaryToolContent}>
            <Ionicons name="newspaper-outline" size={20} color={colors.accent} />
            <View style={styles.secondaryToolText}>
              <Text style={styles.secondaryToolTitle}>Comunidad</Text>
              <Text style={styles.secondaryToolSubtitle}>Noticias y recursos</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </View>
        </AppCard>
      </View>

      {/* Actividad reciente */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Actividad reciente</Text>
        <Pressable onPress={() => navigateTo(ROUTES.INVOICE_HISTORY)}>
          <Text style={styles.sectionLink}>Ver historial</Text>
        </Pressable>
      </View>

      <AppCard>
        {recentInvoices.length === 0 ? (
          <EmptyState
            iconName="receipt-outline"
            title={
              isAuthenticated
                ? 'Sin actividad reciente'
                : 'Inicia sesión para ver tu actividad'
            }
            description={
              isAuthenticated
                ? 'Cuando emitas comprobantes electrónicos, aparecerán aquí.'
                : 'Conecta tu cuenta para consultar tus estadísticas y facturas recientes.'
            }
            actionLabel={isAuthenticated ? 'Ir a emisión' : 'Iniciar sesión'}
            onActionPress={() =>
              navigateTo(isAuthenticated ? ROUTES.INVOICES : ROUTES.LOGIN)
            }
          />
        ) : (
          <View style={styles.recentList}>
            {recentInvoices.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.recentItem,
                  index < recentInvoices.length - 1 && styles.recentItemBorder,
                ]}>
                <View style={styles.recentItemLeft}>
                  <Text style={styles.recentReference} numberOfLines={1}>
                    {item.reference}
                  </Text>
                  <Text style={styles.recentClient} numberOfLines={1}>
                    {item.clientName}
                  </Text>
                </View>
                <View style={styles.recentItemRight}>
                  <Text style={styles.recentAmount}>
                    {formatCurrencyDOP(item.total)}
                  </Text>
                  <Text style={styles.recentStatus}>{item.statusLabel}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    ...typography.h3,
    color: colors.white,
  },
  brandSlogan: {
    ...typography.caption,
    color: '#CBD5E1',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  greetingBlock: {
    marginTop: spacing.lg,
  },
  greetingTitle: {
    ...typography.h1,
    color: colors.white,
  },
  greetingSubtitle: {
    ...typography.subtitle,
    color: '#E2E8F0',
    marginTop: 2,
  },
  sessionBadgeRow: {
    marginTop: spacing.md,
    flexDirection: 'row',
  },
  sessionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    gap: spacing.xs + 2,
  },
  sessionPillActive: {
    backgroundColor: 'rgba(14, 165, 164, 0.22)',
  },
  sessionPillPending: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  sessionDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  sessionPillText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  sectionSpacing: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.navy,
  },
  sectionLink: {
    ...typography.label,
    color: colors.primary,
  },
  demoBadge: {
    backgroundColor: colors.warningSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  demoBadgeText: {
    ...typography.caption,
    fontSize: 11,
    fontWeight: '700',
    color: colors.warning,
  },
  demoNotice: {
    ...typography.caption,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  secondaryToolsRow: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  secondaryToolCard: {
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  secondaryToolContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  secondaryToolText: {
    flex: 1,
  },
  secondaryToolTitle: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  secondaryToolSubtitle: {
    ...typography.caption,
    color: colors.muted,
  },
  recentList: {
    gap: spacing.xs,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  recentItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  recentItemLeft: {
    flex: 1,
  },
  recentReference: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  recentClient: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
  recentItemRight: {
    alignItems: 'flex-end',
  },
  recentAmount: {
    ...typography.bodyMedium,
    color: colors.navy,
  },
  recentStatus: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 2,
  },
});
