import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppButton, AppCard, AppHeader, AppInput, Screen } from "@/components";
import { isApiClientError } from "@/services";
import { colors, spacing } from "@/theme";

import { createInvoice, getInvoiceById } from "../services/invoiceService";

import type {
  CreateInvoiceRequest,
  CreatedInvoice,
  InvoiceType,
} from "../types";

interface InvoiceItemForm {
  descripcion: string;
  cantidad: string;
  precio_unitario: string;
  tasa_itbis: string;
}

const EMPTY_ITEM: InvoiceItemForm = {
  descripcion: "",
  cantidad: "1",
  precio_unitario: "",
  tasa_itbis: "18",
};

export function InvoicesScreen() {
  const [tipoEcf, setTipoEcf] = useState<InvoiceType>("32");
  const [rncReceptor, setRncReceptor] = useState("");
  const [razonSocial, setRazonSocial] = useState("");
  const [latitud, setLatitud] = useState("");
  const [longitud, setLongitud] = useState("");
  const [items, setItems] = useState<InvoiceItemForm[]>([{ ...EMPTY_ITEM }]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [issuedInvoice, setIssuedInvoice] = useState<CreatedInvoice | null>(
    null,
  );

  // Cálculo preliminar del subtotal.
  const subtotal = items.reduce((sum, item) => {
    const cantidad = Number(item.cantidad) || 0;
    const precio = Number(item.precio_unitario) || 0;

    return sum + cantidad * precio;
  }, 0);

  // Cálculo preliminar del ITBIS.
  const totalItbis = items.reduce((sum, item) => {
    const cantidad = Number(item.cantidad) || 0;
    const precio = Number(item.precio_unitario) || 0;
    const tasa = Number(item.tasa_itbis) || 0;

    return sum + cantidad * precio * (tasa / 100);
  }, 0);

  const total = subtotal + totalItbis;

  // Actualizar los datos de un artículo.
  const updateItem = (
    index: number,
    field: keyof InvoiceItemForm,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  // Agregar un artículo.
  const addItem = () => {
    setItems((current) => [...current, { ...EMPTY_ITEM }]);
  };

  // Eliminar un artículo.
  const removeItem = (index: number) => {
    if (items.length === 1) {
      Alert.alert("Atención", "La factura debe tener al menos un artículo.");
      return;
    }

    setItems((current) => current.filter((_, i) => i !== index));
  };

  // Emitir factura.
  const handleSubmit = async () => {
    if (!latitud.trim() || !longitud.trim()) {
      Alert.alert(
        "Ubicación requerida",
        "Debes introducir la latitud y longitud.",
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
      Alert.alert("Ubicación inválida", "Revisa las coordenadas introducidas.");
      return;
    }

    if (tipoEcf === "31" && (!rncReceptor.trim() || !razonSocial.trim())) {
      Alert.alert(
        "Datos del receptor",
        "La Factura 31 requiere RNC y razón social.",
      );
      return;
    }

    if (
      tipoEcf === "32" &&
      Boolean(rncReceptor.trim()) !== Boolean(razonSocial.trim())
    ) {
      Alert.alert(
        "Datos del receptor",
        "Completa ambos datos del receptor o deja los dos vacíos.",
      );
      return;
    }

    const invalidItem = items.some((item) => {
      return (
        !item.descripcion.trim() ||
        !item.cantidad.trim() ||
        !item.precio_unitario.trim() ||
        !item.tasa_itbis.trim() ||
        !Number.isFinite(Number(item.cantidad)) ||
        Number(item.cantidad) <= 0 ||
        !Number.isFinite(Number(item.precio_unitario)) ||
        Number(item.precio_unitario) < 0 ||
        !Number.isFinite(Number(item.tasa_itbis)) ||
        Number(item.tasa_itbis) < 0
      );
    });

    if (invalidItem) {
      Alert.alert(
        "Revisa los artículos",
        "Completa las descripciones y verifica las cantidades, precios e ITBIS.",
      );
      return;
    }

    const commonData = {
      latitud: latitude,
      longitud: longitude,
      items: items.map((item) => ({
        descripcion: item.descripcion.trim(),
        cantidad: Number(item.cantidad),
        precio_unitario: Number(item.precio_unitario),
        tasa_itbis: Number(item.tasa_itbis),
      })),
    };

    const request: CreateInvoiceRequest =
      tipoEcf === "31"
        ? {
            tipo_ecf: "31",
            rnc_receptor: rncReceptor.trim(),
            razon_social_receptor: razonSocial.trim(),
            ...commonData,
          }
        : {
            tipo_ecf: "32",
            ...(rncReceptor.trim() ? { rnc_receptor: rncReceptor.trim() } : {}),
            ...(razonSocial.trim()
              ? { razon_social_receptor: razonSocial.trim() }
              : {}),
            ...commonData,
          };

    setIsLoading(true);
    setIssuedInvoice(null);

    try {
      const response = await createInvoice(request);
      setIssuedInvoice(response.factura);

      Alert.alert(
        "Solicitud procesada",
        `NCF: ${response.factura.ncf}\nEstado DGII: ${response.factura.estado_dgii}`,
      );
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

  // Consultar y actualizar el estado de una factura.
  const handleCheckStatus = async () => {
    if (!issuedInvoice?.id) {
      return;
    }

    setIsCheckingStatus(true);

    try {
      const response = await getInvoiceById(issuedInvoice.id);

      setIssuedInvoice(response.factura);

      Alert.alert(
        "Estado actualizado",
        `NCF: ${response.factura.ncf}\nEstado DGII: ${response.factura.estado_dgii}`,
      );
    } catch (error) {
      let message = "No se pudo consultar el estado de la factura.";

      if (isApiClientError(error)) {
        if (error.status === 401) {
          message = "Tu sesión no es válida o ha expirado.";
        } else if (error.status === 404) {
          message = "No se encontró la factura.";
        } else if (error.status === 429) {
          message = error.retryAfterSeconds
            ? `Espera ${error.retryAfterSeconds} segundos antes de consultar nuevamente.`
            : "Has alcanzado el límite de consultas. Espera antes de intentarlo.";
        } else {
          message = error.message;
        }
      }

      Alert.alert("Error de consulta", message);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  return (
    <Screen scrollable keyboardAvoiding>
      <AppHeader
        title="Emisión de facturas"
        subtitle="Prepara y emite tus comprobantes electrónicos"
      />

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Tipo de comprobante</Text>

        <View style={styles.typeContainer}>
          {(["31", "32"] as const).map((type) => (
            <Pressable
              key={type}
              onPress={() => {
                setTipoEcf(type);
                setIssuedInvoice(null);
              }}
              style={[
                styles.typeButton,
                tipoEcf === type && styles.selectedType,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: tipoEcf === type }}
            >
              <Text
                style={[
                  styles.typeText,
                  tipoEcf === type && styles.selectedTypeText,
                ]}
              >
                {type === "31" ? "Crédito Fiscal" : "Consumo"}
              </Text>

              <Text
                style={[
                  styles.typeCode,
                  tipoEcf === type && styles.selectedTypeText,
                ]}
              >
                e-CF {type}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Datos del receptor</Text>

        <AppInput
          label={`RNC ${tipoEcf === "31" ? "(obligatorio)" : "(opcional)"}`}
          placeholder="RNC del receptor"
          value={rncReceptor}
          onChangeText={setRncReceptor}
        />

        <AppInput
          label={`Razón social ${tipoEcf === "31" ? "(obligatoria)" : "(opcional)"}`}
          placeholder="Nombre o razón social"
          value={razonSocial}
          onChangeText={setRazonSocial}
        />

        <Text style={styles.sectionTitle}>Ubicación de emisión</Text>

        <Text style={styles.helperText}>
          Swagger requiere ambas coordenadas para emitir la factura. Por ahora
          se introducen manualmente.
        </Text>

        <AppInput
          label="Latitud"
          placeholder="Ej. 18.4861"
          value={latitud}
          onChangeText={setLatitud}
        />

        <AppInput
          label="Longitud"
          placeholder="Ej. -69.9312"
          value={longitud}
          onChangeText={setLongitud}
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
    gap: spacing.sm,
  },
  typeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    padding: spacing.md,
    alignItems: "center",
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
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addText: {
    color: colors.primary,
    fontWeight: "700",
  },
  itemCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemTitle: {
    fontWeight: "700",
    color: colors.navy,
  },
  removeText: {
    color: colors.danger,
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
