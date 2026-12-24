import { useCallback, useRef, useState } from 'react';
import * as z from 'zod';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button, HelperText, Text, useTheme } from 'react-native-paper';
import type { SharedInvitation } from '@/src/auth/contracts';
import { ApiClientError, SessionExpiredError, StaleSessionError } from '@/src/auth/errors';
import { accountApi, authSession } from '@/src/auth/runtime';
import { useSharedMotorcycles } from '@/src/auth/useSharedMotorcycles';
import { SectionTitle } from '@/src/components/SectionTitle';
import { SharedMotorcycleCard } from '@/src/components/SharedMotorcycleCard';
import { CARD_SHADOW, RADII, SPACING } from '@/src/theme/theme';

export function SharedGaragePanel({ userId }: { readonly userId: string }) {
  const router = useRouter();
  const theme = useTheme();
  const shared = useSharedMotorcycles();
  const request = useRef(0);
  const [invitations, setInvitations] = useState<readonly SharedInvitation[]>([]);
  const [invitationsLoading, setInvitationsLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string>();
  const [message, setMessage] = useState<{ readonly text: string; readonly type: 'info' | 'error' }>();
  const surface = [styles.surface, CARD_SHADOW, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }];
  const muted = { color: theme.colors.onSurfaceVariant };

  const refreshInvitations = useCallback(async () => {
    const currentRequest = ++request.current;
    setInvitationsLoading(true);
    try {
      const next = await accountApi.listInvitations();
      if (currentRequest !== request.current || authSession.accountId !== userId) return;
      setInvitations(next);
    } catch (error) {
      if (currentRequest !== request.current || authSession.accountId !== userId || error instanceof StaleSessionError || error instanceof SessionExpiredError) return;
      if (error instanceof ApiClientError || error instanceof z.ZodError) setMessage({ text: 'Undangan belum dapat dimuat.', type: 'error' });
      else throw error;
    } finally {
      if (currentRequest === request.current && authSession.accountId === userId) setInvitationsLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    void refreshInvitations();
    return () => { ++request.current; };
  }, [refreshInvitations]));

  const accept = async (invitation: SharedInvitation) => {
    if (acceptingId) return;
    setAcceptingId(invitation.id);
    setMessage(undefined);
    try {
      await accountApi.acceptInvitation(invitation.id);
      if (authSession.accountId !== userId) return;
      await Promise.all([refreshInvitations(), shared.refresh()]);
      if (authSession.accountId === userId) setMessage({ text: `Undangan untuk ${invitation.motorcycleName} diterima. Kendaraan ini sekarang muncul di Garasi.`, type: 'info' });
    } catch (error) {
      if (error instanceof StaleSessionError || error instanceof SessionExpiredError) return;
      if (error instanceof ApiClientError || error instanceof z.ZodError) setMessage({ text: 'Undangan belum dapat diterima. Coba lagi.', type: 'error' });
      else throw error;
    } finally {
      if (authSession.accountId === userId) setAcceptingId(undefined);
    }
  };

  return (
    <>
      <View style={[styles.info, { backgroundColor: theme.colors.surfaceVariant }]}>
        <MaterialCommunityIcons name="information-outline" size={20} color={theme.colors.onSurface} />
        <Text variant="bodySmall" style={[styles.infoText, { color: theme.colors.onSurface }]}>
          Kendaraan bersama disimpan di akun, bukan di perangkat. Laporan kondisi terlihat oleh semua anggota, dan kendaraan ini juga tampil di tab Garasi dengan label Bersama.
        </Text>
      </View>

      {invitations.length > 0 || invitationsLoading ? (
        <>
          <SectionTitle description="Terima untuk menambahkan kendaraan ke Garasi kamu.">Undangan</SectionTitle>
          {invitationsLoading && !invitations.length ? <HelperText type="info" visible>Memuat undangan...</HelperText> : null}
          {invitations.map((invitation) => (
            <View key={invitation.id} style={[surface, styles.invitation]}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.icon, { backgroundColor: theme.colors.primaryContainer }]}>
                <MaterialCommunityIcons name="account-multiple-plus-outline" size={22} color={theme.colors.onPrimaryContainer} />
              </View>
              <View style={styles.copy}>
                <Text variant="titleSmall">{invitation.motorcycleName}</Text>
                <Text variant="bodySmall" style={muted}>Undangan garasi bersama</Text>
              </View>
              <Button mode="contained" compact loading={acceptingId === invitation.id} disabled={acceptingId !== undefined} onPress={() => { void accept(invitation); }} contentStyle={styles.button}>Terima</Button>
            </View>
          ))}
        </>
      ) : null}
      {message ? <HelperText type={message.type} visible accessibilityRole="alert" accessibilityLiveRegion="polite">{message.text}</HelperText> : null}

      <SectionTitle description="Ketuk untuk melihat riwayat kondisi atau mengundang anggota." action="Muat ulang" onAction={() => { void shared.refresh(); }}>Kendaraan bersama</SectionTitle>
      {shared.loading && !shared.motorcycles.length ? <HelperText type="info" visible>Memuat kendaraan bersama...</HelperText> : null}
      {shared.message ? <HelperText type="error" visible accessibilityRole="alert">{shared.message}</HelperText> : null}
      {!shared.loading && !shared.message && !shared.motorcycles.length ? (
        <View style={surface}>
          <Text variant="titleSmall">Belum ada kendaraan bersama</Text>
          <Text variant="bodySmall" style={[muted, styles.emptyDetail]}>Minta pemilik kendaraan mengundang email akun ini, lalu terima undangannya di sini.</Text>
        </View>
      ) : null}
      {shared.motorcycles.map((motorcycle) => (
        <SharedMotorcycleCard key={motorcycle.id} motorcycle={motorcycle} onPress={() => router.push({ pathname: '/shared/[id]', params: { id: motorcycle.id } })} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  surface: { borderWidth: 1, borderRadius: RADII.card, padding: SPACING.lg },
  info: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, borderRadius: RADII.card, padding: SPACING.lg, marginBottom: SPACING.sm },
  infoText: { flex: 1 },
  invitation: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
  icon: { width: 44, height: 44, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  button: { minHeight: 40 },
  emptyDetail: { marginTop: SPACING.xs },
});
