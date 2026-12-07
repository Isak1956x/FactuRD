import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  ErrorMessage,
  Loading,
} from '@/components';
import { colors, radius, spacing, typography, useTheme } from '@/theme';
import { formatCurrencyDOP } from '@/utils';

import { useInvoiceDetail } from '../hooks/useInvoiceDetail';
import type { InvoiceAttachment } from '../types';
import {
  formatInvoiceDate,
  formatInvoiceDateTime,
  formatInvoiceType,
  formatPaymentForm,
  formatPaymentType,
  resolveApiUrl,
} from '../utils/invoiceFormatters';
import {
  fetchInvoicePdf,
  uploadInvoiceAttachment,
} from '../services/invoiceHistoryService';
import { InvoiceItemsList } from './InvoiceItemsList';
import { InvoiceLocationMap } from './InvoiceLocationMap';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';

interface InvoiceDetailModalProps {
  visible: boolean;
  invoiceId: string | null;
  onClose: () => void;
}

interface DetailRowProps {
  label: string;
  value?: string | number | null;
  mono?: boolean;
}

function DetailRow({ label, value, mono }: DetailRowProps) {
  const { colors: themeColors } = useTheme();
  const text =
    value === null || value === undefined || String(value).trim() === ''
      ? '—'
      : String(value);

  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: themeColors.muted }]}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          mono && styles.mono,
          { color: themeColors.text },
        ]}>
        {text}
      </Text>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { colors: themeColors } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: themeColors.navy }]}>{title}</Text>
      {children}
    </View>
  );
}

export function InvoiceDetailModal({
  visible,
  invoiceId,
  onClose,
}: InvoiceDetailModalProps) {
  const { colors: themeColors } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    invoice,
    status,
    isLoading,
    error,
    statusError,
    isRefreshingStatus,
    isSharing,
    shareInfo,
    shareError,
    isFinalStatus,
    retry,
    refreshStatus,
    requestShare,
    reset,
  } = useInvoiceDetail(invoiceId, visible);

  const [actionError, setActionError] = useState<string | null>(null);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [isOpeningPdf, setIsOpeningPdf] = useState(false);

  const handleClose = () => {
    setActionError(null);
    reset();
    onClose();
  };

  const handleOpenUrl = useCallback(async (url?: string | null) => {
    const resolvedUrl = resolveApiUrl(url);
    if (!resolvedUrl) {
      setActionError('El enlace no está disponible.');
      return;
    }

    try {
      setActionError(null);
      await Linking.openURL(resolvedUrl);
    } catch {
      setActionError('No se pudo abrir el enlace.');
    }
  }, []);

  const handleOpenPdf = useCallback(async () => {
    if (!invoice?.pdf_url) {
      setActionError('El enlace del PDF no está disponible.');
      return;
    }

    setActionError(null);
    setIsOpeningPdf(true);
    try {
      const contents = await fetchInvoicePdf(invoice.pdf_url);
      if (Platform.OS === 'web') {
        const pdfUrl = URL.createObjectURL(
          new Blob([contents], { type: 'application/pdf' }),
        );
        await Linking.openURL(pdfUrl);
        return;
      }

      const safeInvoiceName = (invoice.ncf || invoice.id).replace(
        /[^a-zA-Z0-9._-]/g,
        '-',
      );
      const pdfFile = new File(
        Paths.cache,
        `facturd-${safeInvoiceName}-${Date.now()}.pdf`,
      );
      await pdfFile.write(contents);
      if (!(await File.canPreview(pdfFile, { mimeType: 'application/pdf' }))) {
        throw new Error('Este dispositivo no tiene una aplicación compatible para abrir PDF.');
      }
      await File.preview(pdfFile, {
        title: `Factura ${invoice.ncf}`,
        mimeType: 'application/pdf',
      });
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'No se pudo abrir el PDF.',
      );
    } finally {
      setIsOpeningPdf(false);
    }
  }, [invoice]);


  const shareUrl = async (url: string) => {
    const ncf = invoice?.ncf ?? 'Factura';
    try {
      setActionError(null);
      await Share.share({
        title: `Factura ${ncf}`,
        message: `Factura ${ncf}: ${url}`,
        url,
      });
    } catch {
      setActionError('No se pudo abrir el menú de compartir.');
    }
  };

  const handleShare = async () => {
    const info = await requestShare();
    if (info) {
      await shareUrl(info.url);
    }
  };

  const pickAttachment = async (useCamera: boolean) => {
    if (!invoice?.id || isUploadingAttachment) return;
    if ((invoice.adjuntos?.length ?? 0) >= 5) {
      setActionError('Esta factura ya tiene el máximo de 5 adjuntos.');
      return;
    }

    try {
      setActionError(null);
      const permission = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setActionError(
          useCamera
            ? 'Permite el acceso a la cámara para tomar una foto.'
            : 'Permite el acceso a tus fotos para adjuntar una imagen.',
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.8,
          });
      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 6 * 1024 * 1024) {
        setActionError('La imagen supera el límite de 6 MB.');
        return;
      }

      setIsUploadingAttachment(true);
      await uploadInvoiceAttachment(invoice.id, asset);
      retry();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo adjuntar la imagen a la factura.',
      );
    } finally {
      setIsUploadingAttachment(false);
    }
  };

  const handleAddAttachment = () => {
    Alert.alert('Adjuntar foto', 'Elige cómo quieres agregar la evidencia.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cámara', onPress: () => void pickAttachment(true) },
      { text: 'Galería', onPress: () => void pickAttachment(false) },
    ]);
  };

  const renderAttachment = (attachment: InvoiceAttachment) => {
    const attachmentUrl = resolveApiUrl(attachment.url);
    const isImage = attachment.mime?.startsWith('image/');

    return (
      <View
        key={attachment.id}
        style={[
          styles.attachmentRow,
          { borderBottomColor: themeColors.border },
        ]}>
        {isImage && attachmentUrl ? (
          <Image
            source={{ uri: attachmentUrl }}
            style={[
              styles.attachmentThumb,
              { backgroundColor: themeColors.navySoft },
            ]}
          />
        ) : (
          <View
            style={[
              styles.attachmentIcon,
              { backgroundColor: themeColors.primarySoft },
            ]}>
            <Ionicons
              name="document-attach-outline"
              size={20}
              color={themeColors.primary}
            />
          </View>
        )}

        <View style={styles.attachmentInfo}>
          <Text
            style={[styles.attachmentTitle, { color: themeColors.text }]}
            numberOfLines={1}>
            {attachment.descripcion?.trim() ||
              attachment.categoria ||
              'Adjunto'}
          </Text>
          <Text
            style={[styles.attachmentMeta, { color: themeColors.muted }]}
            numberOfLines={1}>
            {attachment.mime || 'Archivo'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir adjunto"
          onPress={() => void handleOpenUrl(attachmentUrl)}
          style={({ pressed }) => [
            styles.attachmentAction,
            { backgroundColor: themeColors.primarySoft },
            pressed && styles.pressed,
          ]}>
          <Ionicons
            name="open-outline"
            size={18}
            color={themeColors.primary}
          />
        </Pressable>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.backdropTint} />
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel="Cerrar detalle de factura"
          onPress={handleClose}
        />

        <View
          style={[
            styles.sheet,
            { backgroundColor: themeColors.white, paddingBottom: Math.max(insets.bottom, spacing.md) },
          ]}>
          <View style={[styles.sheetHeader, { borderBottomColor: themeColors.border }]}>
            <View style={styles.sheetTitleBlock}>
              <Text style={[styles.sheetTitle, { color: themeColors.navy }]}>Detalle de factura</Text>
              <Text style={[styles.sheetSubtitle, { color: themeColors.muted }]} numberOfLines={1}>
                {invoice?.ncf ?? 'Cargando comprobante...'}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={handleClose}
              style={({ pressed }) => [
                styles.closeButton,
                { backgroundColor: themeColors.primarySoft },
                pressed && styles.pressed,
              ]}>
              <Ionicons name="close" size={20} color={themeColors.navy} />
            </Pressable>
          </View>

          {isLoading || (!error && !invoice) ? (
            <Loading message="Cargando factura..." />
          ) : error ? (
            <View style={styles.bodyPadding}>
              <ErrorMessage
                title="No se pudo cargar la factura"
                message={error}
                onRetry={retry}
              />
            </View>
          ) : invoice ? (
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}>
              <AppCard variant="soft" style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                  <View style={styles.summaryIdentity}>
                    <Text style={[styles.ncf, { color: themeColors.navy }]} numberOfLines={1}>
                      {invoice.ncf}
                    </Text>
                    <Text style={[styles.summaryType, { color: themeColors.muted }]} numberOfLines={2}>
                      {formatInvoiceType(
                        invoice.tipo_ecf,
                        invoice.tipo_nombre,
                      )}
                    </Text>
                  </View>
                  <InvoiceStatusBadge
                    status={invoice.estado_dgii}
                    anulada={invoice.anulada}
                  />
                </View>

                <View style={styles.summaryGrid}>
                  <DetailRow
                    label="Fecha"
                    value={formatInvoiceDate(invoice.fecha_emision)}
                  />
                  <DetailRow
                    label="Subtotal"
                    value={formatCurrencyDOP(invoice.subtotal)}
                  />
                  <DetailRow
                    label="ITBIS"
                    value={formatCurrencyDOP(invoice.total_itbis)}
                  />
                  <DetailRow
                    label="Total"
                    value={formatCurrencyDOP(invoice.total)}
                  />
                  {invoice.saldo !== null &&
                  invoice.saldo !== undefined ? (
                    <DetailRow
                      label="Saldo"
                      value={formatCurrencyDOP(invoice.saldo)}
                    />
                  ) : null}
                  <DetailRow
                    label="Forma de pago"
                    value={`${formatPaymentType(
                      invoice.tipo_pago,
                    )} · ${formatPaymentForm(invoice.forma_pago)}`}
                  />
                </View>
              </AppCard>

              {invoice.anulada ? (
                <AppCard style={styles.warningCard}>
                  <Text style={styles.warningText}>
                    Esta factura está marcada como anulada.
                  </Text>
                </AppCard>
              ) : null}

              <Section title="Receptor">
                <DetailRow
                  label="Razón social"
                  value={
                    invoice.receptor?.razon_social?.trim() ||
                    'Consumidor final'
                  }
                />
                <DetailRow label="RNC" value={invoice.receptor?.rnc} />
                <DetailRow
                  label="Dirección"
                  value={invoice.receptor?.direccion}
                />
              </Section>

              {invoice.emisor?.razon_social || invoice.emisor?.rnc ? (
                <Section title="Emisor">
                  <DetailRow
                    label="Razón social"
                    value={invoice.emisor?.razon_social}
                  />
                  <DetailRow label="RNC" value={invoice.emisor?.rnc} />
                </Section>
              ) : null}

              <Section title="Estado DGII">
                <View style={styles.statusHeader}>
                  <InvoiceStatusBadge
                    status={invoice.estado_dgii}
                    anulada={invoice.anulada}
                  />
                  {status?.nombre_estado ? (
                    <Text
                      style={[
                        styles.statusName,
                        { color: themeColors.text },
                      ]}
                      numberOfLines={2}>
                      {status.nombre_estado}
                    </Text>
                  ) : null}
                </View>
                <DetailRow
                  label="Track ID"
                  value={status?.track_id ?? invoice.track_id}
                  mono
                />
                <DetailRow
                  label="Mensaje DGII"
                  value={status?.mensaje_dgii ?? invoice.mensaje_dgii}
                />
                {status?.sugerencia ? (
                  <DetailRow
                    label="Sugerencia"
                    value={status.sugerencia}
                  />
                ) : null}
                {status?.consultado_en ? (
                  <DetailRow
                    label="Consultado"
                    value={formatInvoiceDateTime(status.consultado_en)}
                  />
                ) : null}
                {!isFinalStatus ? (
                  <Text style={styles.pollingHint}>
                    El estado se actualizará automáticamente mientras no sea
                    final.
                  </Text>
                ) : null}
                {statusError ? (
                  <ErrorMessage
                    compact
                    message={statusError}
                    onRetry={() => void refreshStatus()}
                    style={styles.inlineError}
                  />
                ) : null}
              </Section>

              <Section
                title={`Ítems (${invoice.items?.length ?? 0})`}>
                <InvoiceItemsList items={invoice.items} />
              </Section>

              {invoice.notas?.trim() ? (
                <Section title="Notas">
                  <Text style={[styles.bodyText, { color: themeColors.text }]}>
                    {invoice.notas}
                  </Text>
                </Section>
              ) : null}

              {invoice.notas_relacionadas &&
              invoice.notas_relacionadas.length > 0 ? (
                <Section title="Notas relacionadas">
                  {invoice.notas_relacionadas.map((note) => (
                    <DetailRow
                      key={note.id}
                      label={`${note.tipo_ecf ?? 'Nota'} ${
                        note.ncf ?? ''
                      }`.trim()}
                      value={
                        note.total !== null && note.total !== undefined
                          ? formatCurrencyDOP(note.total)
                          : note.estado_dgii
                      }
                    />
                  ))}
                </Section>
              ) : null}

              {invoice.referencia ? (
                <Section title="Referencia">
                  <DetailRow
                    label="NCF"
                    value={invoice.referencia.ncf}
                    mono
                  />
                  <DetailRow
                    label="Factura"
                    value={invoice.referencia.factura_id}
                  />
                  <DetailRow
                    label="Código"
                    value={
                      invoice.referencia.codigo_nombre ??
                      invoice.referencia.codigo
                    }
                  />
                  {invoice.referencia.fecha ? (
                    <DetailRow
                      label="Fecha"
                      value={formatInvoiceDate(
                        invoice.referencia.fecha,
                      )}
                    />
                  ) : null}
                </Section>
              ) : null}

              {invoice.adjuntos && invoice.adjuntos.length > 0 ? (
                <Section
                  title={`Adjuntos (${invoice.adjuntos.length})`}>
                  {invoice.adjuntos.map(renderAttachment)}
                  <AppButton
                    title="Adjuntar foto"
                    variant="secondary"
                    loading={isUploadingAttachment}
                    disabled={isUploadingAttachment || invoice.adjuntos.length >= 5}
                    onPress={handleAddAttachment}
                    style={styles.sectionButton}
                  />
                </Section>
              ) : (
                <Section title="Adjuntos">
                  <Text style={[styles.bodyText, { color: themeColors.text }]}>
                    Añade una foto o evidencia vinculada a esta factura.
                  </Text>
                  <AppButton
                    title="Adjuntar foto"
                    variant="secondary"
                    loading={isUploadingAttachment}
                    disabled={isUploadingAttachment}
                    onPress={handleAddAttachment}
                    style={styles.sectionButton}
                  />
                </Section>
              )}

              {invoice.qr_url ? (
                <Section title="Verificación DGII">
                  <Text style={[styles.bodyText, { color: themeColors.text }]}>
                    Consulta el timbre de esta factura en el portal de DGII.
                  </Text>
                  <AppButton
                    title="Abrir consulta DGII"
                    variant="outline"
                    onPress={() => void handleOpenUrl(invoice.qr_url)}
                    style={styles.sectionButton}
                  />
                </Section>
              ) : null}

              {invoice.pdf_url ? (
                <Section title="Documento">
                  <AppButton
                    title="Abrir PDF"
                    loading={isOpeningPdf}
                    disabled={isOpeningPdf}
                    variant="secondary"
                    onPress={() => void handleOpenPdf()}
                    style={styles.sectionButton}
                  />
                </Section>
              ) : null}

              <Section title="Ubicación">
                <InvoiceLocationMap
                  location={invoice.ubicacion}
                  label={invoice.ncf}
                />
              </Section>

              {actionError ? (
                <ErrorMessage
                  compact
                  title="Acción no completada"
                  message={actionError}
                  style={styles.inlineError}
                />
              ) : null}

              <View style={styles.actions}>
                <AppButton
                  title="Compartir"
                  variant="secondary"
                  onPress={() => void handleShare()}
                  loading={isSharing}
                  disabled={isSharing}
                />
                <AppButton
                  title="Actualizar estado"
                  variant="outline"
                  onPress={() => void refreshStatus()}
                  loading={isRefreshingStatus}
                  disabled={isRefreshingStatus}
                />
                <AppButton
                  title="Cerrar"
                  variant="outline"
                  onPress={handleClose}
                />
              </View>

              {shareInfo ? (
                <AppCard variant="soft" style={styles.shareCard}>
                  <Text style={styles.shareTitle}>
                    Enlace para compartir
                  </Text>
                  <Text
                    style={styles.shareUrl}
                    numberOfLines={2}
                    selectable>
                    {shareInfo.url}
                  </Text>
                  <Text style={styles.shareMeta}>
                    Expira: {formatInvoiceDateTime(shareInfo.expira)}
                  </Text>

                  <View style={styles.shareActions}>
                    <AppButton
                      title="Compartir enlace"
                      onPress={() => void shareUrl(shareInfo.url)}
                    />
                    {shareInfo.whatsapp_url ? (
                      <AppButton
                        title="WhatsApp"
                        variant="secondary"
                        onPress={() =>
                          void handleOpenUrl(shareInfo.whatsapp_url)
                        }
                      />
                    ) : null}
                    {shareInfo.mailto_url ? (
                      <AppButton
                        title="Correo"
                        variant="outline"
                        onPress={() =>
                          void handleOpenUrl(shareInfo.mailto_url)
                        }
                      />
                    ) : null}
                  </View>
                </AppCard>
              ) : null}

              {shareError ? (
                <ErrorMessage
                  compact
                  title="No se pudo compartir"
                  message={shareError}
                  style={styles.inlineError}
                />
              ) : null}
            </ScrollView>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdropTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.navy,
    opacity: 0.45,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitleBlock: {
    flex: 1,
  },
  sheetTitle: {
    ...typography.h3,
    color: colors.navy,
  },
  sheetSubtitle: {
    ...typography.caption,
    color: colors.muted,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  bodyPadding: {
    padding: spacing.md,
  },
  summaryCard: {
    gap: spacing.md,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  summaryIdentity: {
    flex: 1,
    gap: 2,
  },
  ncf: {
    ...typography.mono,
    color: colors.navy,
    fontWeight: '600',
  },
  summaryType: {
    ...typography.caption,
    color: colors.muted,
  },
  summaryGrid: {
    gap: 0,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.navy,
    marginBottom: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailLabel: {
    ...typography.caption,
    color: colors.muted,
    flexShrink: 0,
  },
  detailValue: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    textAlign: 'right',
  },
  mono: {
    ...typography.mono,
    textAlign: 'right',
    flex: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    paddingBottom: spacing.xs,
  },
  statusName: {
    ...typography.bodyMedium,
    flexShrink: 1,
  },
  pollingHint: {
    ...typography.caption,
    color: colors.muted,
    marginTop: spacing.xs,
  },
  inlineError: {
    marginTop: spacing.xs,
  },
  bodyText: {
    ...typography.body,
    color: colors.text,
  },
  warningCard: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  warningText: {
    ...typography.bodyMedium,
    color: colors.danger,
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  attachmentThumb: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.navySoft,
  },
  attachmentIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentTitle: {
    ...typography.label,
    color: colors.navy,
  },
  attachmentMeta: {
    ...typography.caption,
    color: colors.muted,
  },
  attachmentAction: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionButton: {
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  shareCard: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  shareTitle: {
    ...typography.label,
    color: colors.navy,
  },
  shareUrl: {
    ...typography.body,
    color: colors.primary,
  },
  shareMeta: {
    ...typography.caption,
    color: colors.muted,
  },
  shareActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
});
