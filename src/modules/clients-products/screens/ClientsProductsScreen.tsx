import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
  EmptyState,
  ErrorMessage,
  Loading,
  Screen,
} from '@/components';
import { isApiClientError } from '@/services/api';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

import { ClientFormModal, ProductFormModal } from '../components';
import { useClientsProducts } from '../hooks/useClientsProducts';
import type { Cliente, Producto } from '../types';

export function ClientsProductsScreen() {
  const { colors: themeColors } = useTheme();
  const {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    clients,
    products,
    loading,
    refreshing,
    error,
    refresh,
    saveClient,
    removeClient,
    saveProduct,
    removeProduct,
    lookupRnc,
  } = useClientsProducts();

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Cliente | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Producto | null>(null);

  const handleCreatePress = () => {
    if (activeTab === 'clientes') {
      setEditingClient(null);
      setClientModalOpen(true);
    } else {
      setEditingProduct(null);
      setProductModalOpen(true);
    }
  };

  const confirmDeleteClient = (client: Cliente) => {
    Alert.alert(
      'Eliminar cliente',
      `¿Seguro que deseas eliminar a "${client.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeClient(client.id);
            } catch (err) {
              Alert.alert(
                'Error',
                isApiClientError(err)
                  ? err.message
                  : 'No se pudo eliminar el cliente.',
              );
            }
          },
        },
      ],
    );
  };

  const confirmDeleteProduct = (product: Producto) => {
    Alert.alert(
      'Eliminar producto',
      `¿Seguro que deseas eliminar "${product.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeProduct(product.id);
            } catch (err) {
              Alert.alert(
                'Error',
                isApiClientError(err)
                  ? err.message
                  : 'No se pudo eliminar el producto.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <AppHeader
        title="Clientes y productos"
        subtitle="Catálogo comercial de FactuRD"
      />

      <View style={[styles.tabs, { backgroundColor: themeColors.white }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'clientes' && { backgroundColor: themeColors.primary }]}
          onPress={() => setActiveTab('clientes')}
        >
          <Text
            style={[
              styles.tabText,
              { color: themeColors.muted },
              activeTab === 'clientes' && styles.tabTextActive,
            ]}
          >
            Clientes ({clients.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'productos' && { backgroundColor: themeColors.primary }]}
          onPress={() => setActiveTab('productos')}
        >
          <Text
            style={[
              styles.tabText,
              { color: themeColors.muted },
              activeTab === 'productos' && styles.tabTextActive,
            ]}
          >
            Productos ({products.length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.toolbar}>
        <View style={styles.searchWrap}>
          <AppInput
            placeholder={
              activeTab === 'clientes'
                ? 'Buscar por nombre o RNC...'
                : 'Buscar producto o servicio...'
            }
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={styles.addBtnWrap}>
          <AppButton title="+ Nuevo" onPress={handleCreatePress} />
        </View>
      </View>

      {error ? <ErrorMessage message={error} onRetry={refresh} /> : null}

      {loading && !refreshing ? (
        <Loading message="Cargando catálogo..." />
      ) : activeTab === 'clientes' ? (
        <FlatList
          data={clients}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              iconName="people-outline"
              title={search.trim() ? 'Sin resultados' : 'Sin clientes registrados'}
              description={
                search.trim()
                  ? `No se encontraron clientes para "${search.trim()}".`
                  : 'Agrega tu primer cliente y consulta su RNC directamente en DGII.'
              }
            />
          }
          renderItem={({ item }) => (
            <AppCard style={styles.card}>
              <Text style={[styles.itemTitle, { color: themeColors.navy }]}>{item.nombre}</Text>
              <Text style={[styles.itemMeta, { color: themeColors.muted }]}>RNC / Cédula: {item.rnc}</Text>
              {item.correo ? (
                <Text style={[styles.itemMeta, { color: themeColors.muted }]}>{item.correo}</Text>
              ) : null}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  onPress={() => {
                    setEditingClient(item);
                    setClientModalOpen(true);
                  }}
                >
                  <Text style={[styles.editAction, { color: themeColors.primary }]}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmDeleteClient(item)}>
                  <Text style={[styles.deleteAction, { color: themeColors.danger }]}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </AppCard>
          )}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              iconName="pricetag-outline"
              title={search.trim() ? 'Sin resultados' : 'Sin productos ni servicios'}
              description={
                search.trim()
                  ? `No se encontraron productos para "${search.trim()}".`
                  : 'Registra tus productos o servicios con su precio y tasa de ITBIS.'
              }
            />
          }
          renderItem={({ item }) => (
            <AppCard style={styles.card}>
              <View style={styles.productHeader}>
                <Text style={[styles.itemTitle, { color: themeColors.navy }]}>{item.nombre}</Text>
                <View style={[styles.badge, { backgroundColor: themeColors.primarySoft }]}>
                  <Text style={[styles.badgeText, { color: themeColors.primary }]}>
                    {item.bien_servicio === 2 ? 'Servicio' : 'Producto'}
                  </Text>
                </View>
              </View>
              <Text style={[styles.itemMeta, { color: themeColors.muted }]}>
                RD$ {Number(item.precio ?? item.precio_unitario ?? 0).toFixed(2)} · ITBIS{' '}
                {item.tasa_itbis}%
              </Text>
              {item.codigo ? (
                <Text style={[styles.itemMeta, { color: themeColors.muted }]}>Código: {item.codigo}</Text>
              ) : null}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  onPress={() => {
                    setEditingProduct(item);
                    setProductModalOpen(true);
                  }}
                >
                  <Text style={[styles.editAction, { color: themeColors.primary }]}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => confirmDeleteProduct(item)}>
                  <Text style={[styles.deleteAction, { color: themeColors.danger }]}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </AppCard>
          )}
        />
      )}

      <ClientFormModal
        visible={clientModalOpen}
        editingClient={editingClient}
        onClose={() => setClientModalOpen(false)}
        onSave={saveClient}
        onLookupRnc={lookupRnc}
      />

      <ProductFormModal
        visible={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSave={saveProduct}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.sm,
  },
  tabActive: {
    backgroundColor: colors.navy,
  },
  tabText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.muted,
  },
  tabTextActive: {
    color: colors.white,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  searchWrap: {
    flex: 1,
  },
  addBtnWrap: {
    width: 100,
    marginTop: 2,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  card: {
    marginBottom: spacing.sm,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemTitle: {
    ...typography.subtitle,
    fontWeight: '700',
    color: colors.navy,
    flex: 1,
  },
  itemMeta: {
    ...typography.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  badge: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  editAction: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  deleteAction: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.danger,
  },
});
