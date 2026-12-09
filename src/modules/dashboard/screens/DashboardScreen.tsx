import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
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
import {
  api,
  CATALOG_API_PATHS,
  DASHBOARD_API_PATHS,
  isApiClientError,
} from '@/services';
import { obtenerMiEmpresa } from '@/modules/auth/services/authService';
import { env } from '@/config';
import { colors, radius, spacing, typography, useTheme } from '@/theme';
import { formatCount, formatCurrencyDOP } from '@/utils';
import { QuickActionCard, StatCard } from '../components';
import type {
  DashboardSummary,
  InvoiceTypeCatalogResponse,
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
  totalItbis: 0,
  isDemoData: true,
  porEstado: {},
  porTipo: [],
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

function mergeInvoiceTypeStats(
  catalog: InvoiceTypeCatalogResponse['items'],
  stats: DashboardSummary['porTipo'],
): DashboardSummary['porTipo'] {
  const types = new Map(
    catalog.map(({ codigo, nombre }) => [codigo, nombre] as const),
  );
  const statsByType = new Map(
    stats.map((item) => [item.tipo_ecf, item] as const),
  );

  for (const item of stats) {
    if (!types.has(item.tipo_ecf)) {
      types.set(item.tipo_ecf, item.nombre);
    }
  }

  return Array.from(types, ([tipo_ecf, nombre]) => {
    const item = statsByType.get(tipo_ecf);
    return {
      tipo_ecf,
      nombre: nombre || item?.nombre || `e-CF ${tipo_ecf}`,
      cantidad: Number(item?.cantidad ?? 0),
      total: Number(item?.total ?? 0),
      itbis: Number(item?.itbis ?? 0),
    };
  }).sort((a, b) => Number(a.tipo_ecf) - Number(b.tipo_ecf));
}

function resolveCompanyLogo(url?: string | null): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${env.apiBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Pantalla principal Dashboard (Módulo del Capitán).
 */
export function DashboardScreen() {
  const { isAuthenticated, user } = useAuth();
  const { colors: themeColors } = useTheme();
  const [summary, setSummary] = useState<DashboardSummary>(DEMO_SUMMARY);
  const [recentInvoices, setRecentInvoices] = useState<RecentInvoicePreview[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companyConfigured, setCompanyConfigured] = useState<boolean | null>(null);
  const [companyDefaultLogo, setCompanyDefaultLogo] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (asRefresh = false) => {
      if (!isAuthenticated) {
        setSummary(DEMO_SUMMARY);
        setRecentInvoices([]);
        setCompanyConfigured(null);
        setCompanyDefaultLogo(null);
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
        const [statsRes, invoicesRes, typeCatalogRes] = await Promise.all([
          api.get<EstadisticasApiResponse>(DASHBOARD_API_PATHS.STATISTICS),
          api.get<FacturasListApiResponse>(DASHBOARD_API_PATHS.INVOICES, {
            params: { pagina: 1, por_pagina: 5 },
          }),
          api.get<InvoiceTypeCatalogResponse>(CATALOG_API_PATHS.ECF_TYPES),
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
          totalItbis: Number(statsRes.resumen?.itbis ?? 0),
          isDemoData: false,
          porEstado,
          porTipo: mergeInvoiceTypeStats(
            typeCatalogRes.items ?? [],
            statsRes.por_tipo ?? [],
          ),
        });

        const list = Array.isArray(invoicesRes.facturas)
          ? invoicesRes.facturas.map(mapFacturaToPreview)
          : [];
        setRecentInvoices(list);
        try {
          const company = await obtenerMiEmpresa();
          setCompanyConfigured(company.configurada);
          setCompanyDefaultLogo(
            resolveCompanyLogo(company.logo_por_defecto_url),
          );
        } catch {
          setCompanyConfigured(null);
          setCompanyDefaultLogo(null);
        }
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
          setCompanyConfigured(null);
          setCompanyDefaultLogo(null);
          setError(null);
        }
        return;
      }

      try {
        const [statsRes, invoicesRes, typeCatalogRes] = await Promise.all([
          api.get<EstadisticasApiResponse>(DASHBOARD_API_PATHS.STATISTICS),
          api.get<FacturasListApiResponse>(DASHBOARD_API_PATHS.INVOICES, {
            params: { pagina: 1, por_pagina: 5 },
          }),
          api.get<InvoiceTypeCatalogResponse>(CATALOG_API_PATHS.ECF_TYPES),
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
          totalItbis: Number(statsRes.resumen?.itbis ?? 0),
          isDemoData: false,
          porEstado,
          porTipo: mergeInvoiceTypeStats(
            typeCatalogRes.items ?? [],
            statsRes.por_tipo ?? [],
          ),
        });

        const list = Array.isArray(invoicesRes.facturas)
          ? invoicesRes.facturas.map(mapFacturaToPreview)
          : [];
        setRecentInvoices(list);
        try {
          const company = await obtenerMiEmpresa();
          if (isMounted) {
            setCompanyConfigured(company.configurada);
            setCompanyDefaultLogo(
              resolveCompanyLogo(company.logo_por_defecto_url),
            );
          }
        } catch {
          if (isMounted) {
            setCompanyConfigured(null);
            setCompanyDefaultLogo(null);
          }
        }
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
      <AppCard style={[styles.heroCard, { backgroundColor: '#14213D', borderColor: '#1E293B' }]}>
        <View style={styles.heroTopRow}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Ionicons name="document-text" size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text style={[styles.brandName, { color: '#FFFFFF' }]}>FactuRD</Text>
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
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        <View style={styles.greetingBlock}>
          <Text style={[styles.greetingTitle, { color: '#FFFFFF' }]}>{greetingName}</Text>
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
                { backgroundColor: isAuthenticated ? themeColors.accent : themeColors.warning },
              ]}
            />
            <Text style={[styles.sessionPillText, { color: '#FFFFFF' }]}>
              {isAuthenticated ? 'Sesión activa' : 'Modo base · Sin sesión iniciada'}
            </Text>
          </View>
        </View>
      </AppCard>

      {isAuthenticated && companyConfigured === false ? (
        <AppCard
          onPress={() => navigateTo(ROUTES.COMPANY)}
          style={styles.companyBanner}>
          <View style={[styles.companyIcon, { backgroundColor: themeColors.primarySoft }]}>
            {companyDefaultLogo ? (
              <Image
                source={{ uri: companyDefaultLogo }}
                style={styles.companyDefaultLogo}
                resizeMode="contain"
              />
            ) : (
              <Ionicons name="sad-outline" size={30} color={themeColors.muted} />
            )}
          </View>
          <View style={styles.companyBannerText}>
            <Text style={[styles.companyBannerTitle, { color: themeColors.navy }]}>
              Configura tu empresa
            </Text>
            <Text style={[styles.companyBannerSubtitle, { color: themeColors.muted }]}>
              Tus facturas salen sin nombre y con logo triste
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={themeColors.muted} />
        </AppCard>
      ) : null}

      {error ? (
        <ErrorMessage
          message={error}
          onRetry={() => void loadDashboard(false)}
          style={styles.sectionSpacing}
        />
      ) : null}

      {/* Resumen de indicadores */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Resumen</Text>
        {summary.isDemoData ? (
          <View style={styles.demoBadge}>
            <Text style={styles.demoBadgeText}>DEMO · Swagger pendiente</Text>
          </View>
        ) : null}
      </View>

      {summary.isDemoData ? (
        <Text style={[styles.demoNotice, { color: themeColors.muted }]}>
          Valores de demostración para validar la interfaz. Se conectarán a la API al confirmar el endpoint en Swagger.
        </Text>
      ) : null}

      {isLoading ? (
        <Loading message="Cargando resumen..." />
      ) : (
        <>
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
            <StatCard
              label="ITBIS"
              value={formatCurrencyDOP(summary.totalItbis)}
              iconName="calculator-outline"
              tone="primary"
            />
          </View>

          {Object.keys(summary.porEstado).length > 0 ? (
            <AppCard style={styles.chartCard}>
              <Text style={[styles.chartTitle, { color: themeColors.navy }]}>Facturas por estado</Text>
              {Object.entries(summary.porEstado)
                .sort(([, a], [, b]) => b - a)
                .map(([state, count]) => {
                  const max = Math.max(...Object.values(summary.porEstado), 1);
                  const color =
                    state === 'aceptado'
                      ? themeColors.success
                      : state === 'enviado'
                        ? themeColors.warning
                        : state === 'rechazado'
                          ? themeColors.danger
                          : themeColors.primary;
                  return (
                    <View key={state} style={styles.chartRow}>
                      <Text style={[styles.chartLabel, { color: themeColors.text }]}>
                        {state.replaceAll('_', ' ')}
                      </Text>
                      <View style={[styles.chartTrack, { backgroundColor: themeColors.navySoft }]}>
                        <View
                          style={[
                            styles.chartBar,
                            {
                              width: `${Math.max((count / max) * 100, 8)}%`,
                              backgroundColor: color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.chartCount, { color: themeColors.muted }]}>
                        {count}
                      </Text>
                    </View>
                  );
                })}
            </AppCard>
          ) : null}
          <AppCard style={styles.chartCard}>
            <Text style={[styles.chartTitle, { color: themeColors.navy }]}>
              Facturas por tipo de e-CF
            </Text>
            {summary.porTipo.length > 0 ? (
              summary.porTipo.map((item, index) => {
                const max = Math.max(
                  ...summary.porTipo.map((type) => type.cantidad),
                  1,
                );
                const chartColors = [
                  themeColors.primary,
                  themeColors.accent,
                  themeColors.success,
                  themeColors.warning,
                ];
                return (
                  <View key={item.tipo_ecf} style={styles.chartRow}>
                    <Text
                      style={[styles.chartLabel, { color: themeColors.text }]}
                      numberOfLines={1}>
                      {item.nombre || `e-CF ${item.tipo_ecf}`}
                    </Text>
                    <View
                      style={[
                        styles.chartTrack,
                        { backgroundColor: themeColors.navySoft },
                      ]}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            width: `${(item.cantidad / max) * 100}%`,
                            backgroundColor:
                              chartColors[index % chartColors.length],
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.chartCount, { color: themeColors.muted }]}>
                      {item.cantidad}
                    </Text>
                  </View>
                );
              })
            ) : (
              <Text style={[styles.demoNotice, { color: themeColors.muted }]}>
                Aún no hay facturas para mostrar por tipo.
              </Text>
            )}
          </AppCard>
        </>
      )}

      {/* Accesos rápidos */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Accesos rápidos</Text>
      </View>

      <View style={styles.grid}>
        <QuickActionCard
          title="Nueva factura"
          subtitle="Emitir comprobante"
          iconName="add-circle-outline"
          accentColor={themeColors.primary}
          accentBackground={themeColors.primarySoft}
          onPress={() => navigateTo(ROUTES.INVOICES)}
        />
        <QuickActionCard
          title="Clientes"
          subtitle="Gestionar directorio"
          iconName="people-outline"
          accentColor={themeColors.accent}
          accentBackground={themeColors.accentSoft}
          onPress={() => navigateTo(ROUTES.CLIENTS_PRODUCTS)}
        />
        <QuickActionCard
          title="Productos"
          subtitle="Catálogo y precios"
          iconName="cube-outline"
          accentColor={themeColors.navy}
          accentBackground={themeColors.navySoft}
          onPress={() => navigateTo(ROUTES.CLIENTS_PRODUCTS)}
        />
        <QuickActionCard
          title="Historial"
          subtitle="Consultar estados"
          iconName="receipt-outline"
          accentColor={themeColors.success}
          accentBackground={themeColors.successSoft}
          onPress={() => navigateTo(ROUTES.INVOICE_HISTORY)}
        />
      </View>

      {/* Acceso directo a comunidad */}
      <View style={styles.secondaryToolsRow}>
        <AppCard
          onPress={() => navigateTo(ROUTES.COMMUNITY)}
          style={styles.secondaryToolCard}>
          <View style={styles.secondaryToolContent}>
            <Ionicons name="newspaper-outline" size={20} color={themeColors.accent} />
            <View style={styles.secondaryToolText}>
              <Text style={[styles.secondaryToolTitle, { color: themeColors.navy }]}>Comunidad</Text>
              <Text style={[styles.secondaryToolSubtitle, { color: themeColors.muted }]}>Noticias y recursos</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={themeColors.muted} />
          </View>
        </AppCard>
      </View>

      {/* Actividad reciente */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Actividad reciente</Text>
        <Pressable onPress={() => navigateTo(ROUTES.INVOICE_HISTORY)}>
          <Text style={[styles.sectionLink, { color: themeColors.primary }]}>Ver historial</Text>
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
                  <Text style={[styles.recentReference, { color: themeColors.navy }]} numberOfLines={1}>
                    {item.reference}
                  </Text>
                  <Text style={[styles.recentClient, { color: themeColors.muted }]} numberOfLines={1}>
                    {item.clientName}
                  </Text>
                </View>
                <View style={styles.recentItemRight}>
                  <Text style={[styles.recentAmount, { color: themeColors.navy }]}>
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
  companyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  companyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  companyDefaultLogo: {
    width: 48,
    height: 48,
  },
  companyBannerText: {
    flex: 1,
  },
  companyBannerTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
  companyBannerSubtitle: {
    ...typography.caption,
    marginTop: 2,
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
  chartCard: {
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  chartTitle: {
    ...typography.subtitle,
    fontWeight: '700',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chartLabel: {
    ...typography.caption,
    width: 92,
    textTransform: 'capitalize',
  },
  chartTrack: {
    flex: 1,
    height: 10,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  chartBar: {
    height: '100%',
    borderRadius: radius.full,
  },
  chartCount: {
    ...typography.caption,
    width: 24,
    textAlign: 'right',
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
