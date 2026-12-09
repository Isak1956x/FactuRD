import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppCard,
  AppHeader,
  EmptyState,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import {
  InvoiceCard,
  InvoiceDetailModal,
  InvoiceTypeFilter,
} from '../components';
import { useInvoiceHistory } from '../hooks/useInvoiceHistory';
import type { Invoice } from '../types';

function InvoiceSeparator() {
  return <View style={styles.separator} />;
}

export function InvoiceHistoryScreen() {
  const { colors: themeColors } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );

  const {
    invoices,
    total,
    selectedType,
    setSelectedType,
    isLoading,
    isRefreshing,
    isLoadingMore,
    error,
    loadMoreError,
    hasMore,
    refresh,
    retry,
    loadMore,
  } = useInvoiceHistory();

  const handleOpenInvoice = useCallback((invoice: Invoice) => {
    setSelectedInvoiceId(invoice.id);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedInvoiceId(null);
  }, []);

  const renderInvoice = useCallback(
    ({ item }: ListRenderItemInfo<Invoice>) => (
      <InvoiceCard
        invoice={item}
        onPress={() => handleOpenInvoice(item)}
      />
    ),
    [handleOpenInvoice],
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerContent}>
        <AppHeader
          title="Historial de facturas"
          subtitle="Consulta, estado y detalle de tus comprobantes"
          rightAction={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Actualizar facturas"
              accessibilityState={{
                disabled: isLoading || isRefreshing,
                busy: isRefreshing,
              }}
              disabled={isLoading || isRefreshing}
              onPress={refresh}
              style={({ pressed }) => [
                styles.headerAction,
                { backgroundColor: themeColors.white, borderColor: themeColors.border },
                (isLoading || isRefreshing) && styles.headerActionDisabled,
                pressed && styles.pressed,
              ]}>
              {isRefreshing ? (
                <ActivityIndicator size="small" color={themeColors.primary} />
              ) : (
                <Ionicons
                  name="refresh-outline"
                  size={20}
                  color={themeColors.navy}
                />
              )}
            </Pressable>
          }
        />

        <InvoiceTypeFilter
          selectedType={selectedType}
          onSelect={setSelectedType}
        />

        <View style={styles.resultsRow}>
          <Text style={[styles.resultsText, { color: themeColors.muted }]}>
            {isLoading
              ? 'Buscando facturas...'
              : `${total} ${total === 1 ? 'factura' : 'facturas'}`}
          </Text>
          {selectedType ? (
            <Text style={[styles.resultsHint, { color: themeColors.primary }]}>Filtro por tipo activo</Text>
          ) : null}
        </View>

        {error && invoices.length > 0 ? (
          <ErrorMessage
            compact
            message={error}
            onRetry={refresh}
            style={styles.inlineError}
          />
        ) : null}
      </View>
    ),
    [
      error,
      invoices.length,
      isLoading,
      isRefreshing,
      refresh,
      selectedType,
      setSelectedType,
      total,
      themeColors.border,
      themeColors.muted,
      themeColors.navy,
      themeColors.primary,
      themeColors.white,
    ],
  );

  const renderEmpty = () => {
    if (isLoading) {
      return <Loading message="Cargando facturas..." />;
    }

    if (error) {
      return (
        <View style={styles.stateWrapper}>
          <ErrorMessage
            title="No se pudieron cargar las facturas"
            message={error}
            onRetry={retry}
          />
        </View>
      );
    }

    return (
      <View style={styles.stateWrapper}>
        <AppCard>
          <EmptyState
            iconName="receipt-outline"
            title={
              selectedType
                ? 'Sin facturas de este tipo'
                : 'Aún no hay facturas'
            }
            description={
              selectedType
                ? 'Prueba con otro tipo de comprobante o consulta todas las facturas.'
                : 'Cuando emitas o recibas comprobantes aparecerán aquí.'
            }
            actionLabel={selectedType ? 'Ver todas' : 'Actualizar'}
            onActionPress={
              selectedType ? () => setSelectedType('') : refresh
            }
          />
        </AppCard>
      </View>
    );
  };

  const renderFooter = () => {
    if (isLoadingMore) {
      return <Loading message="Cargando más facturas..." size="small" />;
    }

    if (loadMoreError) {
      return (
        <View style={styles.footerState}>
          <ErrorMessage
            compact
            message={loadMoreError}
            onRetry={() => void loadMore()}
          />
        </View>
      );
    }

    if (hasMore && invoices.length > 0) {
      return (
        <Text style={styles.footerHint}>
          Desliza para cargar más facturas
        </Text>
      );
    }

    return null;
  };

  return (
    <Screen padded={false}>
      <FlatList
        data={invoices}
        keyExtractor={(item) => item.id}
        renderItem={renderInvoice}
        ItemSeparatorComponent={InvoiceSeparator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        refreshing={isRefreshing}
        onRefresh={refresh}
        onEndReached={() => {
          if (hasMore && !loadMoreError) {
            void loadMore();
          }
        }}
        onEndReachedThreshold={0.4}
        showsVerticalScrollIndicator={false}
      />

      <InvoiceDetailModal
        visible={selectedInvoiceId !== null}
        invoiceId={selectedInvoiceId}
        onClose={handleCloseDetail}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  headerContent: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActionDisabled: {
    opacity: 0.55,
  },
  resultsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  resultsText: {
    ...typography.caption,
    color: colors.muted,
  },
  resultsHint: {
    ...typography.caption,
    color: colors.primary,
  },
  separator: {
    height: spacing.sm,
  },
  stateWrapper: {
    paddingTop: spacing.sm,
  },
  footerState: {
    paddingVertical: spacing.md,
  },
  footerHint: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  inlineError: {
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
});
