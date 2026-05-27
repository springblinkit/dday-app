// ============================================================
// 로컬 알림 스케줄링
// expo-notifications 사용 (서버 X)
// ============================================================

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { Dday } from '@/types/dday';
import { getNextOccurrence } from './ddayCalculator';

/** Expo Go 에서는 SDK 53+ 부터 알림 기능이 제한됨. dev build/standalone 에서만 시도 */
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** 알림 권한 요청. 첫 실행 시 1회 호출 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (isExpoGo) return false;
  if (!Device.isDevice) return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let final = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    final = status;
  }
  if (final !== 'granted') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  return true;
}

/** 한 D-day에 대해 사용자가 설정한 시점들에 알림 예약 */
export async function scheduleNotificationsFor(dday: Dday): Promise<string[]> {
  if (isExpoGo) return [];
  await cancelNotificationsFor(dday.id);

  if (!dday.notifications || dday.notifications.length === 0) return [];
  const granted = await ensureNotificationPermission();
  if (!granted) return [];

  const target = getNextOccurrence(dday);
  const scheduledIds: string[] = [];

  for (const cfg of dday.notifications) {
    const trigger = new Date(target);
    trigger.setDate(target.getDate() - cfg.daysBefore);
    trigger.setHours(cfg.hour, cfg.minute, 0, 0);

    // 과거면 스킵
    if (trigger.getTime() <= Date.now()) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: dday.title,
        body:
          cfg.daysBefore === 0
            ? `${dday.title} D-Day!`
            : `${dday.title} D-${cfg.daysBefore}`,
        data: { ddayId: dday.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: trigger,
      },
    });
    scheduledIds.push(id);
  }
  return scheduledIds;
}

/** dday.id 로 예약된 모든 알림 취소 */
export async function cancelNotificationsFor(ddayId: string): Promise<void> {
  if (isExpoGo) return;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of all) {
    if (n.content?.data && (n.content.data as any).ddayId === ddayId) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
}

/** 모든 알림 취소 (앱 초기화용) */
export async function cancelAllNotifications(): Promise<void> {
  if (isExpoGo) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
