import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppInput, EmptyState, ErrorMessage, Loading } from '@/components';
import {
  listClients,
  listProducts,
} from '@/modules/clients-products/services/clientsProductsService';
import type { Cliente, Producto } from '@/modules/clients-products/types';
import { isApiClientError } from '@/services/api';
import { colors, radius, spacing, typography, useTheme } from '@/theme';

interface CatalogPickerModalProps {
  visible: boolean;
  mode: 'client' | 'product';
  onClose: () => void;
  onSelectClient?: (client: Cliente) => void;
  onSelectProduct?: (product: Producto) => void;
}

export function CatalogPickerModal({
  visible,
  mode,
  onClose,
  onSelectClient,
  onSelectProduct,
}: CatalogPickerModalProps) {
  const { colors: themeColors } = useTheme();
  const [search, setSearch] = useState('');
  const [clients, setClients] = useState<Cliente[]>([]);
  const [products, setProducts] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    if (!visible) return;
    const currentRequestId = ++requestId.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        if (mode === 'client') {
          const res = await listClients(search);
          if (currentRequestId !== requestId.current) return;
          setClients(res.clientes ?? []);
        } else {
          const res = await listProducts(search);
          if (currentRequestId !== requestId.current) return;
          setProducts(res.productos ?? []);
        }
      } catch (err) {
        if (currentRequestId === requestId.current) {
          setError(
            isApiClientError(err)
              ? err.message
              : 'No se pudo cargar el catálogo.',
          );
        }
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
        }
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      requestId.current += 1;
    };
  }, [visible, mode, search]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: themeColors.white }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: themeColors.navy }]}>
              {mode === 'client'
                ? 'Seleccionar cliente'
                : 'Agregar producto del catálogo'}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.closeText, { color: themeColors.primary }]}>Cerrar</Text>
            </TouchableOpacity>
          </View>

          <AppInput
            placeholder={
              mode === 'client'
                ? 'Buscar por nombre o RNC...'
                : 'Buscar producto o servicio...'
            }
            value={search}
            onChangeText={setSearch}
          />

          {error ? <ErrorMessage message={error} /> : null}

          {loading ? (
            <Loading message="Cargando..." />
          ) : mode === 'client' ? (
            <FlatList
              data={clients}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <EmptyState
                  iconName="people-outline"
                  title={search.trim() ? 'Sin resultados' : 'Sin clientes'}
                  description="No hay clientes disponibles."
                />
              }
              renderItem={({ item }) => (
                <Pressable
                  style={[styles.row, { borderBottomColor: themeColors.border }]}
                  onPress={() => {
                    onSelectClient?.(item);
                    onClose();
                  }}
                >
                  <Text style={[styles.rowTitle, { color: themeColors.navy }]}>{item.nombre}</Text>
                  <Text style={[styles.rowMeta, { color: themeColors.muted }]}>RNC: {item.rnc}</Text>
                </Pressable>
              )}
            />
          ) : (
            <FlatList
              data={products}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <EmptyState
                  iconName="pricetag-outline"
                  title={search.trim() ? 'Sin resultados' : 'Sin productos'}
                  description="No hay productos disponibles."
                />
              }
              renderItem={({ item }) => (
                <Pressable
                  style={[styles.row, { borderBottomColor: themeColors.border }]}
                  onPress={() => {
                    onSelectProduct?.(item);
                    onClose();
                  }}
                >
                  <Text style={[styles.rowTitle, { color: themeColors.navy }]}>{item.nombre}</Text>
                  <Text style={[styles.rowMeta, { color: themeColors.muted }]}>
                    RD$ {Number(item.precio ?? item.precio_unitario ?? 0).toFixed(2)} · ITBIS{' '}
                    {item.tasa_itbis}%
                  </Text>
                </Pressable>
              )}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 33, 61, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.navy,
  },
  closeText: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  row: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.background,
  },
  rowTitle: {
    ...typography.subtitle,
    color: colors.navy,
    fontWeight: '600',
  },
  rowMeta: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
});
