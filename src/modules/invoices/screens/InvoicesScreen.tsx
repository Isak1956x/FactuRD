import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AppButton, AppCard, AppHeader, Screen } from "@/components";
import { ProductFormModal } from "@/modules/clients-products/components/ProductFormModal";
import {
  createProduct,
  listClients,
} from "@/modules/clients-products/services/clientsProductsService";
import type {
  Cliente,
  CreateProductoRequest,
  Producto,
} from "@/modules/clients-products/types";
import { InvoiceDetailModal } from "@/modules/invoice-history/components/InvoiceDetailModal";
import { isApiClientError } from "@/services";
import { colors, spacing, useTheme } from "@/theme";

import { CatalogPickerModal } from "../components/CatalogPickerModal";
import { createInvoice } from "../services/invoiceService";

import type {
  CreateInvoiceRequest,
  CreatedInvoice,
  InvoiceType,
} from "../types";

interface InvoiceItemForm {
  producto_id: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  tasa_itbis: number;
  bien_servicio: number;
}

export function InvoicesScreen() {
  const { colors: themeColors } = useTheme();
  const [tipoEcf, setTipoEcf] = useState<InvoiceType>("32");
  const [clients, setClients] = useState<Cliente[]>([]);
  const [selectedClient, setSelectedClient] = useState<Cliente | null>(null);
  const [clientsLoaded, setClientsLoaded] = useState(false);
  const [clientLoadError, setClientLoadError] = useState<string | null>(null);
  const [latitud, setLatitud] = useState("");
  const [longitud, setLongitud] = useState("");
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [items, setItems] = useState<InvoiceItemForm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [clientSelectorVisible, setClientSelectorVisible] = useState(false);
  const [productPickerVisible, setProductPickerVisible] = useState(false);
  const [addItemModalVisible, setAddItemModalVisible] = useState(false);
  const [productFormVisible, setProductFormVisible] = useState(false);
  const [issuedInvoice, setIssuedInvoice] = useState<CreatedInvoice | null>(
    null,
  );
  const [invoiceDetailId, setInvoiceDetailId] = useState<string | null>(null);
  const gpsRequestInFlight = useRef(false);
  const hasGpsLocation = useRef(false);

  const loadClients = useCallback(async () => {
    setClientsLoaded(false);
    setClientLoadError(null);
    try {
      const response = await listClients();
      const nextClients = response.clientes ?? [];
      setClients(nextClients);
      setSelectedClient((current) =>
        current
          ? nextClients.find((client) => client.id === current.id) ?? null
          : null,
      );
      setClientsLoaded(true);
    } catch (error) {
      setClientLoadError(
        isApiClientError(error)
          ? error.message
          : "No se pudo cargar el catálogo de clientes.",
      );
    }
  }, []);

  const fetchGpsLocation = useCallback(async () => {
    if (gpsRequestInFlight.current) return;
    gpsRequestInFlight.current = true;
    setIsLocating(true);
    setGpsError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setGpsError("Activa el permiso de ubicación para registrar la factura.");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLatitud(pos.coords.latitude.toFixed(6));
      setLongitud(pos.coords.longitude.toFixed(6));
      hasGpsLocation.current = true;
    } catch (error) {
      setGpsError(
        error instanceof Error
          ? error.message
          : "No se pudo obtener la ubicación GPS.",
      );
    } finally {
      gpsRequestInFlight.current = false;
      setIsLocating(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadClients();
      if (!hasGpsLocation.current) void fetchGpsLocation();
    }, [loadClients, fetchGpsLocation]),
  );

  const subtotal = items.reduce((sum, item) => {
    return sum + item.cantidad * item.precio_unitario;
  }, 0);

  const totalItbis = items.reduce((sum, item) => {
    return sum + item.cantidad * item.precio_unitario * (item.tasa_itbis / 100);
  }, 0);

  const total = subtotal + totalItbis;

  const clearEmissionResult = () => {
    setIssuedInvoice(null);
    setInvoiceDetailId(null);
  };

  const updateQuantity = (productId: string, delta: number) => {
    clearEmissionResult();
    setItems((current) =>
      current.flatMap((item) => {
        if (item.producto_id !== productId) return [item];
        const cantidad = item.cantidad + delta;
        return cantidad > 0 ? [{ ...item, cantidad }] : [];
      }),
    );
  };

  const addProductToInvoice = (product: Producto) => {
    clearEmissionResult();
    const newItem: InvoiceItemForm = {
      producto_id: product.id,
      descripcion: product.nombre,
      cantidad: 1,
      precio_unitario: Number(product.precio ?? product.precio_unitario ?? 0),
      tasa_itbis: Number(product.tasa_itbis ?? 18),
      bien_servicio: product.bien_servicio ?? 1,
    };
    setItems((current) => {
      const existing = current.find(
        (item) => item.producto_id === product.id,
      );
      if (existing) {
        return current.map((item) =>
          item.producto_id === product.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item,
        );
      }
      return [...current, newItem];
    });
  };

  const clearInvoice = () => {
    Alert.alert(
      "Limpiar factura",
      "Se borrarán el cliente y todos los artículos de esta factura.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Limpiar",
          style: "destructive",
          onPress: () => {
            setTipoEcf("32");
            setSelectedClient(null);
            setItems([]);
            clearEmissionResult();
            hasGpsLocation.current = false;
            setLatitud("");
            setLongitud("");
            void fetchGpsLocation();
          },
        },
      ],
    );
  };

  const handleSubmit = async () => {
    if (!clientsLoaded) {
      Alert.alert(
        "Clientes no disponibles",
        clientLoadError ?? "Espera a que cargue el catálogo de clientes.",
      );
      return;
    }

    if (tipoEcf !== "32" && !selectedClient) {
      Alert.alert(
        "Selecciona un cliente",
        "Para este tipo de comprobante debes seleccionar un cliente.",
      );
      return;
    }

    if (!latitud.trim() || !longitud.trim()) {
      Alert.alert(
        "Ubicación requerida",
        "Espera a que se obtenga tu ubicación GPS antes de emitir.",
      );
      return;
    }

    const latitude = Number(latitud);
    const longitude = Number(longitud);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      Alert.alert(
        "Ubicación inválida",
        "El GPS devolvió coordenadas fuera del rango válido.",
      );
      return;
    }

    if (items.length === 0 || items.some((item) => item.cantidad <= 0)) {
      Alert.alert(
        "Agrega productos",
        "La factura debe tener al menos un producto o servicio.",
      );
      return;
    }

    const commonData = {
      latitud: latitude,
      longitud: longitude,
      ...(selectedClient ? { cliente_id: selectedClient.id } : {}),
      items: items.map(({ producto_id, cantidad }) => ({
        producto_id,
        cantidad,
      })),
    };

    const request: CreateInvoiceRequest =
      tipoEcf === "31"
        ? {
            tipo_ecf: "31",
            ...commonData,
          }
        : tipoEcf === "32"
          ? {
            tipo_ecf: "32",
            ...commonData,
          }
          : {
            tipo_ecf: tipoEcf,
            ...commonData,
          };

    setIsLoading(true);
    setIssuedInvoice(null);

    try {
      const response = await createInvoice(request);
      setIssuedInvoice(response.factura);
      setInvoiceDetailId(response.factura.id);
    } catch (error) {
      let message = "No se pudo emitir la factura.";

      if (isApiClientError(error)) {
        if (error.status === 401) {
          message = "Tu sesión no es válida o ha expirado.";
        } else if (error.status === 429) {
          message = error.retryAfterSeconds
            ? `Límite de emisiones alcanzado. Espera ${error.retryAfterSeconds} segundos.`
            : "Límite de emisiones alcanzado. Consulta el tiempo indicado por el servidor.";
        } else if (error.status === 422) {
          message = "Los datos enviados no son válidos. Revisa la factura.";
        } else if (error.status === 502) {
          message = "Hubo un problema de comunicación con DGII.";
        } else if (error.status === 503) {
          message =
            "La empresa o el certificado todavía no están configurados.";
        } else {
          message = error.message;
        }
      }

      Alert.alert("Error de emisión", message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader
        title="Emisión de facturas"
        subtitle="Prepara y emite tus comprobantes electrónicos"
      />

      <AppCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Tipo de comprobante</Text>

        <View style={styles.typeContainer}>
          {(["31", "32", "44", "45"] as const).map((type) => (
            <Pressable
              key={type}
              disabled={!clientsLoaded || (!selectedClient && type !== "32")}
              onPress={() => {
                setTipoEcf(type);
                clearEmissionResult();
              }}
              style={[
                styles.typeButton,
                { borderColor: themeColors.borderStrong },
                tipoEcf === type && { backgroundColor: themeColors.primary, borderColor: themeColors.primary },
                (!clientsLoaded || (!selectedClient && type !== "32")) && styles.disabled,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: tipoEcf === type }}
            >
              <Text
                style={[
                  styles.typeText,
                  { color: themeColors.text },
                  tipoEcf === type && styles.selectedTypeText,
                ]}
              >
                {type === "31"
                  ? "Crédito Fiscal"
                  : type === "32"
                    ? "Consumo"
                    : type === "44"
                      ? "Regímenes Esp."
                      : "Gubernamental"}
              </Text>

              <Text
                style={[
                  styles.typeCode,
                  { color: themeColors.muted },
                  tipoEcf === type && styles.selectedTypeText,
                ]}
              >
                e-CF {type}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.clientField}>
          <Text style={[styles.fieldLabel, { color: themeColors.text }]}>Cliente</Text>
          <Pressable
            disabled={!clientsLoaded}
            onPress={() => setClientSelectorVisible(true)}
            accessibilityRole="button"
            style={[
              styles.clientSelect,
              { backgroundColor: themeColors.white, borderColor: themeColors.borderStrong },
              !clientsLoaded && styles.disabled,
            ]}
          >
            <Text style={[styles.clientSelectText, { color: themeColors.text }]} numberOfLines={1}>
              {selectedClient?.nombre ?? "Consumidor final"}
            </Text>
            <Ionicons name="chevron-down" size={18} color={themeColors.muted} />
          </Pressable>
        </View>

        {clientLoadError ? (
          <View>
            <Text style={[styles.helperText, { color: themeColors.danger }]}>{clientLoadError}</Text>
            <AppButton title="Reintentar" variant="outline" onPress={() => void loadClients()} />
          </View>
        ) : null}

        <View style={styles.locationRow}>
          <Ionicons
            name={gpsError ? "warning-outline" : "location-outline"}
            size={17}
            color={gpsError ? themeColors.danger : themeColors.primary}
          />
          <Text style={[styles.helperText, { color: gpsError ? themeColors.danger : themeColors.muted }]}>
            {isLocating
              ? "Obteniendo ubicación GPS..."
              : gpsError
                ? gpsError
                : latitud && longitud
                  ? `Ubicación GPS registrada (${latitud}, ${longitud})`
                  : "Ubicación GPS pendiente"}
          </Text>
        </View>

        <View style={styles.itemsHeader}>
          <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Productos</Text>
          <Pressable onPress={() => setAddItemModalVisible(true)} accessibilityRole="button">
            <Text style={[styles.addText, { color: themeColors.primary }]}>+ Agregar</Text>
          </Pressable>
        </View>

        {items.map((item) => (
          <View
            key={item.producto_id}
            style={[
              styles.productRow,
              { backgroundColor: themeColors.white, borderColor: themeColors.border },
            ]}
          >
            <View style={styles.productDetails}>
              <Text style={[styles.productName, { color: themeColors.text }]} numberOfLines={1}>
                {item.descripcion}
              </Text>
              <View style={styles.productMeta}>
                <Text
                  style={[
                    styles.productKind,
                    { color: themeColors.primary, backgroundColor: themeColors.primarySoft },
                  ]}
                >
                  {item.bien_servicio === 2 ? "Servicio" : "Producto"}
                </Text>
                <Text style={[styles.productPrice, { color: themeColors.muted }]} numberOfLines={1}>
                  RD$ {item.precio_unitario.toFixed(2)} · ITBIS {item.tasa_itbis}%
                </Text>
              </View>
            </View>
            <View style={styles.quantityControl}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Quitar una unidad de ${item.descripcion}`}
                onPress={() => updateQuantity(item.producto_id, -1)}
                style={[styles.quantityButton, { backgroundColor: themeColors.background }]}
              >
                <Ionicons name="remove" size={18} color={themeColors.text} />
              </Pressable>
              <Text style={[styles.quantityText, { color: themeColors.text }]}>{item.cantidad}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Agregar una unidad de ${item.descripcion}`}
                onPress={() => updateQuantity(item.producto_id, 1)}
                style={[styles.quantityButton, { backgroundColor: themeColors.background }]}
              >
                <Ionicons name="add" size={18} color={themeColors.text} />
              </Pressable>
            </View>
          </View>
        ))}

        {items.length === 0 ? (
          <Text style={[styles.helperText, { color: themeColors.muted }]}>
            Agrega un producto o servicio para iniciar la factura.
          </Text>
        ) : null}

        <View style={[styles.summary, { backgroundColor: themeColors.primarySoft }]}>
          <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Resumen de factura</Text>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: themeColors.muted }]}>Subtotal</Text>
            <Text style={[styles.summaryValue, { color: themeColors.text }]}>RD$ {subtotal.toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: themeColors.muted }]}>ITBIS</Text>
            <Text style={[styles.summaryValue, { color: themeColors.text }]}>RD$ {totalItbis.toFixed(2)}</Text>
          </View>

          <View style={[styles.totalRow, { borderTopColor: themeColors.borderStrong }]}>
            <Text style={[styles.totalLabel, { color: themeColors.navy }]}>TOTAL</Text>
            <Text style={[styles.totalValue, { color: themeColors.primary }]}>RD$ {total.toFixed(2)}</Text>
          </View>
        </View>

        <AppButton
          title="Emitir factura"
          loading={isLoading}
          disabled={
            !clientsLoaded ||
            isLocating ||
            !latitud ||
            !longitud ||
            items.length === 0 ||
            (tipoEcf !== "32" && !selectedClient)
          }
          onPress={handleSubmit}
        />

        {issuedInvoice && (
          <View style={[styles.result, { backgroundColor: themeColors.primarySoft }]}>
            <Text style={[styles.resultTitle, { color: themeColors.navy }]}>Factura procesada</Text>

            <Text style={{ color: themeColors.text }}>NCF: {issuedInvoice.ncf}</Text>
            <Text style={{ color: themeColors.text }}>Estado DGII: {issuedInvoice.estado_dgii}</Text>
            <Text style={{ color: themeColors.text }}>Total: RD$ {issuedInvoice.total}</Text>
            <AppButton
              title="Ver detalle, PDF y estado DGII"
              variant="secondary"
              onPress={() => setInvoiceDetailId(issuedInvoice.id)}
            />
          </View>
        )}

        <AppButton
          title="Limpiar todo"
          variant="outline"
          disabled={isLoading}
          onPress={clearInvoice}
        />

        <View style={styles.itemsHeader}>
          <Text style={styles.sectionTitle}>Artículos o servicios</Text>

          <Pressable onPress={addItem} accessibilityRole="button">
            <Text style={styles.addText}>+ Agregar</Text>
          </Pressable>
        </View>

        {items.map((item, index) => (
          <View key={index} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle}>Artículo {index + 1}</Text>

              {items.length > 1 && (
                <Pressable
                  onPress={() => removeItem(index)}
                  accessibilityRole="button"
                >
                  <Text style={styles.removeText}>Eliminar</Text>
                </Pressable>
              )}
            </View>

            <AppInput
              label="Descripción"
              placeholder="Nombre del producto o servicio"
              value={item.descripcion}
              onChangeText={(value) => updateItem(index, "descripcion", value)}
            />

            <AppInput
              label="Cantidad"
              placeholder="Ej. 1"
              value={item.cantidad}
              onChangeText={(value) => updateItem(index, "cantidad", value)}
            />

            <AppInput
              label="Precio unitario"
              placeholder="Ej. 500"
              value={item.precio_unitario}
              onChangeText={(value) =>
                updateItem(index, "precio_unitario", value)
              }
            />

            <AppInput
              label="Tasa ITBIS (%)"
              placeholder="Ej. 18 o 0"
              value={item.tasa_itbis}
              onChangeText={(value) => updateItem(index, "tasa_itbis", value)}
            />
          </View>
        ))}

        <View style={styles.summary}>
          <Text style={styles.sectionTitle}>Resumen de factura</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>RD$ {subtotal.toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>ITBIS</Text>
            <Text style={styles.summaryValue}>RD$ {totalItbis.toFixed(2)}</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL</Text>
            <Text style={styles.totalValue}>RD$ {total.toFixed(2)}</Text>
          </View>
        </View>

        <AppButton
          title="Emitir factura"
          loading={isLoading}
          onPress={handleSubmit}
        />

        {issuedInvoice && (
          <View style={styles.result}>
            <Text style={styles.resultTitle}>Factura procesada</Text>

            <Text>NCF: {issuedInvoice.ncf}</Text>
            <Text>Estado DGII: {issuedInvoice.estado_dgii}</Text>
            <Text>Total: RD$ {issuedInvoice.total}</Text>
            <Text>ID: {issuedInvoice.id}</Text>

            <AppButton
              title="Consultar estado DGII"
              loading={isCheckingStatus}
              onPress={handleCheckStatus}
            />
          </View>
        )}
      </AppCard>
      <Modal
        visible={clientSelectorVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setClientSelectorVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.selectorSheet, { backgroundColor: themeColors.white }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Cliente</Text>
              <Pressable onPress={() => setClientSelectorVisible(false)}>
                <Text style={[styles.addText, { color: themeColors.primary }]}>Cerrar</Text>
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Pressable
                onPress={() => {
                  setSelectedClient(null);
                  setTipoEcf("32");
                  clearEmissionResult();
                  setClientSelectorVisible(false);
                }}
                style={[styles.clientOption, { borderBottomColor: themeColors.border }]}
              >
                <Text style={[styles.productName, { color: themeColors.text }]}>Consumidor final</Text>
                <Text style={[styles.helperText, { color: themeColors.muted }]}>Sin datos de receptor</Text>
              </Pressable>
              {clients.map((client) => (
                <Pressable
                  key={client.id}
                  onPress={() => {
                    setSelectedClient(client);
                    clearEmissionResult();
                    setClientSelectorVisible(false);
                  }}
                  style={[styles.clientOption, { borderBottomColor: themeColors.border }]}
                >
                  <Text style={[styles.productName, { color: themeColors.text }]}>{client.nombre}</Text>
                  <Text style={[styles.helperText, { color: themeColors.muted }]}>RNC: {client.rnc}</Text>
                </Pressable>
              ))}
              {clients.length === 0 ? (
                <View style={styles.catalogHint}>
                  <Text style={[styles.helperText, { color: themeColors.muted }]}>
                    También puedes agregar clientes en Catálogo.
                  </Text>
                  <Pressable
                    onPress={() => {
                      setClientSelectorVisible(false);
                      router.push("/(tabs)/clients-products");
                    }}
                  >
                    <Text style={[styles.catalogLink, { color: themeColors.primary }]}>Abrir Catálogo</Text>
                  </Pressable>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <CatalogPickerModal
        visible={productPickerVisible}
        mode="product"
        onClose={() => setProductPickerVisible(false)}
        onSelectProduct={addProductToInvoice}
      />

      <Modal
        visible={addItemModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddItemModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.addItemSheet, { backgroundColor: themeColors.white }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>Agregar artículo</Text>
            <AppButton
              title="Elegir producto o servicio"
              onPress={() => {
                setAddItemModalVisible(false);
                setProductPickerVisible(true);
              }}
            />
            <AppButton
              title="Crear producto o servicio"
              variant="secondary"
              onPress={() => {
                setAddItemModalVisible(false);
                setProductFormVisible(true);
              }}
            />
            <AppButton
              title="Cancelar"
              variant="outline"
              onPress={() => setAddItemModalVisible(false)}
            />
          </View>
        </View>
      </Modal>

      <ProductFormModal
        visible={productFormVisible}
        editingProduct={null}
        onClose={() => setProductFormVisible(false)}
        onSave={async (payload, editingId) => {
          if (
            editingId ||
            typeof payload.nombre !== "string" ||
            typeof payload.precio !== "number" ||
            (payload.tasa_itbis !== 0 &&
              payload.tasa_itbis !== 16 &&
              payload.tasa_itbis !== 18) ||
            (payload.bien_servicio !== 1 && payload.bien_servicio !== 2)
          ) {
            throw new Error("No se pudo crear el producto.");
          }
          const newProduct: CreateProductoRequest = {
            nombre: payload.nombre,
            precio: payload.precio,
            tasa_itbis: payload.tasa_itbis,
            bien_servicio: payload.bien_servicio,
            ...(payload.categoria ? { categoria: payload.categoria } : {}),
            ...(payload.imagen_url ? { imagen_url: payload.imagen_url } : {}),
          };
          const response = await createProduct(newProduct);
          addProductToInvoice(response.producto);
        }}
      />

      <InvoiceDetailModal
        visible={invoiceDetailId !== null}
        invoiceId={invoiceDetailId}
        onClose={() => setInvoiceDetailId(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.navy,
    fontSize: 17,
    fontWeight: "700",
  },
  helperText: {
    color: colors.muted,
    fontSize: 13,
  },
  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  typeButton: {
    width: "48%",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: "center",
  },
  disabled: {
    opacity: 0.45,
  },
  selectedType: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeText: {
    color: colors.text,
    fontWeight: "700",
  },
  typeCode: {
    color: colors.muted,
    marginTop: 4,
  },
  selectedTypeText: {
    color: colors.white,
  },
  clientField: {
    gap: spacing.xs,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  clientSelect: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  clientSelectText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addText: {
    color: colors.primary,
    fontWeight: "700",
  },
  productRow: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  productDetails: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  productName: {
    fontSize: 15,
    fontWeight: "600",
  },
  productMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  productKind: {
    overflow: "hidden",
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 11,
    fontWeight: "600",
  },
  productPrice: {
    flexShrink: 1,
    fontSize: 12,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityText: {
    minWidth: 20,
    textAlign: "center",
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(20, 33, 61, 0.45)",
  },
  addItemSheet: {
    padding: spacing.lg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    gap: spacing.md,
  },
  selectorSheet: {
    maxHeight: "78%",
    padding: spacing.lg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  clientOption: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  catalogHint: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  catalogLink: {
    fontSize: 13,
    fontWeight: "600",
  },
  result: {
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    gap: spacing.xs,
  },
  resultTitle: {
    color: colors.navy,
    fontSize: 16,
    fontWeight: "700",
  },
  summary: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 14,
  },
  summaryValue: {
    color: colors.text,
    fontWeight: "600",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#CBD5E1",
    paddingTop: spacing.sm,
  },
  totalLabel: {
    color: colors.navy,
    fontWeight: "700",
  },
  totalValue: {
    color: colors.primary,
    fontSize: 19,
    fontWeight: "700",
  },
});
