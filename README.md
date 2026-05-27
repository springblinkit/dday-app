# D-Day App (Expo)

React Native(Expo) 기반 디데이 카운터 앱. Android/iOS 지원, 완전 오프라인, 로컬 저장, 로컬 알림.

## 폴더 구조

```
dday-app/
├── App.tsx                 # 앱 엔트리
├── app.json                # Expo 설정 (권한, 플러그인)
├── eas.json                # EAS Build 프로파일
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js
├── assets/                 # 아이콘/스플래시 (수동 추가 필요)
└── src/
    ├── components/         # 재사용 UI
    │   ├── DdayCard.tsx
    │   ├── EmptyState.tsx
    │   ├── FloatingButton.tsx
    │   ├── PresetGrid.tsx
    │   └── SegmentedRow.tsx
    ├── context/
    │   └── AppContext.tsx  # 전역 상태(설정/D-day/테마)
    ├── i18n/
    │   ├── index.ts        # 언어 감지 + 훅
    │   ├── ko.ts
    │   └── en.ts
    ├── navigation/
    │   └── AppNavigator.tsx
    ├── presets/
    │   └── presets.ts      # 10개 카테고리 프리셋 정의
    ├── screens/
    │   ├── HomeScreen.tsx
    │   ├── AddEditScreen.tsx
    │   ├── DetailScreen.tsx
    │   └── SettingsScreen.tsx
    ├── storage/
    │   └── ddayStorage.ts  # AsyncStorage CRUD
    ├── theme/
    │   └── colors.ts       # 라이트/다크 팔레트
    ├── types/
    │   └── dday.ts         # 데이터 모델
    └── utils/
        ├── ddayCalculator.ts # 계산 핵심 로직
        ├── lunar.ts          # 음↔양 변환 래퍼
        └── notifications.ts  # 로컬 알림 스케줄링
```

## 실행 방법 (Windows)

```powershell
cd C:\Users\user\Desktop\blinkit\dday-app
npm install
npm start
```

* Expo Go 앱(Android/iOS 모두 가능)으로 QR 스캔하면 즉시 실행됩니다.
  단, `expo-notifications`의 일부 기능은 SDK 53 부터 Expo Go에서 동작이 제한됩니다.
  로컬 알림 풀 테스트는 development build를 권장합니다.
* Android 에뮬레이터: `npm run android` (Android Studio 필요)

### Development Build (Android, Windows)

알림 등 네이티브 기능을 완전히 테스트하려면 dev client APK를 만듭니다.

```powershell
npm install -g eas-cli
eas login
eas build:configure
npm run build:android       # development profile (APK)
```

빌드 완료되면 EAS 콘솔에서 APK를 다운받아 기기에 설치하고,
`npm run start:dev` 로 개발 서버를 띄운 뒤 dev client에서 접속하세요.

### iOS (Windows에서는 EAS Build 필요)

```powershell
npm run build:ios           # development (시뮬레이터 X, 실기기 IPA)
npm run build:ios:prod      # 프로덕션 IPA, App Store 제출용
```

* Apple Developer 계정($99/년) 필요
* EAS가 인증서/프로비저닝 프로파일을 자동 관리
* 시뮬레이터용은 `eas build --profile development --platform ios --simulator`

## 주요 기능 매핑

| 요구사항 | 구현 위치 |
|---|---|
| 메인 카드 목록 + 빈 상태 | [HomeScreen.tsx](src/screens/HomeScreen.tsx), [EmptyState.tsx](src/components/EmptyState.tsx) |
| FAB + 추가 화면 이동 | [FloatingButton.tsx](src/components/FloatingButton.tsx) |
| 정렬 (가까운 순 / 등록순 / 이름순) | [HomeScreen.tsx:48](src/screens/HomeScreen.tsx) |
| 길게 누르기 메뉴 (수정/삭제) | [HomeScreen.tsx:75](src/screens/HomeScreen.tsx) |
| 10종 프리셋 (커플/시험/생일/음력생일 등) | [presets.ts](src/presets/presets.ts), [PresetGrid.tsx](src/components/PresetGrid.tsx) |
| 6종 계산 모드 (D-day/days/months/weeks/ymd/age) | [ddayCalculator.ts](src/utils/ddayCalculator.ts) |
| 6종 반복 모드 (일/주/월/년/음력/없음) | [ddayCalculator.ts:35](src/utils/ddayCalculator.ts) |
| 음력 ↔ 양력 변환 | [lunar.ts](src/utils/lunar.ts) (korean-lunar-calendar) |
| 사진 추가 (갤러리) | [AddEditScreen.tsx:117](src/screens/AddEditScreen.tsx) (expo-image-picker) |
| 상단바 표시 옵션 | 데이터 필드 `pinToStatusBar` 저장 (구현 자리만 마련) |
| 로컬 알림 (당일/D-7/D-1 등) | [notifications.ts](src/utils/notifications.ts) |
| 로컬 저장 (영구) | [ddayStorage.ts](src/storage/ddayStorage.ts) (AsyncStorage) |
| 다국어 한/영 (시스템/수동) | [i18n/](src/i18n) |
| 다크 모드 | [colors.ts](src/theme/colors.ts), [AppContext.tsx](src/context/AppContext.tsx) |
| 카드 색상 커스터마이징 | [AddEditScreen.tsx:230](src/screens/AddEditScreen.tsx) |
| 이미지로 SNS 공유 | [DetailScreen.tsx:75](src/screens/DetailScreen.tsx) (react-native-view-shot + expo-sharing) |
| 홈 위젯 | 구조만 (아래 별도 섹션 참고) |

## 데이터 모델 (요약)

```ts
interface Dday {
  id: string;
  title: string;
  date: string;              // "yyyy-MM-dd"
  preset: PresetCategory;    // 'couple' | 'exam' | ... | 'custom'
  calculationMode:           // 'dday' | 'days' | 'months' | 'weeks' | 'ymd' | 'age'
  repeatMode:                // 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'lunar'
  repeatInterval?: number;   // daily 반복에서 사용
  isLunar: boolean;          // date 가 음력 날짜인지
  imageUri?: string;
  pinToStatusBar: boolean;
  notifications: { daysBefore, hour, minute }[];
  themeColor?: string;       // 카드 색상
  createdAt, updatedAt: string;
}
```

저장은 `AsyncStorage` 의 단일 키 `@dday-app/ddays` 에 배열로 직렬화.
사용량이 늘어나면 `expo-sqlite` 로 마이그레이션해도 됩니다 (스키마 단순).

## 홈 화면 위젯 (1차 구조)

위젯은 Expo 의 일반 JS 코드만으론 만들 수 없고, 네이티브 모듈 작성이 필요합니다.
권장 방식은 **config plugin + prebuild** 입니다.

### Android (Glance/RemoteViews)
1. `npx expo prebuild --platform android` 로 `android/` 폴더 생성
2. `android/app/src/main/java/.../widget/DdayWidgetProvider.kt` 추가
   - `AppWidgetProvider` 상속, `onUpdate` 에서 SharedPreferences 또는
     앱과 공유하는 파일을 읽어 `RemoteViews` 로 렌더
3. `AndroidManifest.xml` 에 `<receiver>` 등록 + widget XML
4. JS 쪽에서는 데이터 변경 시 native module 호출로 위젯 업데이트 트리거
5. 이를 그대로 유지하려면 위 변경을 **config plugin** (`./plugins/withDdayWidget.js`) 으로 만들어 `app.json plugins` 에 등록 → 다음 prebuild 부터 자동 적용

### iOS (WidgetKit)
1. `npx expo prebuild --platform ios` 로 `ios/` 생성
2. Xcode 에서 Widget Extension 타겟 추가
3. App Group 으로 데이터 공유 (`group.com.example.ddayapp`)
4. 앱 쪽에서 `react-native-shared-group-preferences` 등으로 JSON 쓰기,
   위젯은 SwiftUI 로 읽어 렌더
5. EAS Build 에서 빌드 시 widget 타겟이 함께 빌드되도록 config plugin 작성

> 1차 버전에서는 데이터 모델과 저장 위치만 통일하고 (현재 AsyncStorage),
> 위젯 구현은 별도 PR 로 진행하는 것을 권장합니다.

## 다음 단계 권장

1. `npm install` 실행 — 의존성 버전 충돌이 있으면 `npx expo install --check` 로 자동 보정
2. assets 폴더에 `icon.png`, `splash.png`, `adaptive-icon.png`, `notification-icon.png`, `favicon.png` 추가
   (간단 테스트는 빈 PNG 하나로 모두 대체해도 됨)
3. `eas.json` 의 `projectId` 를 본인 EAS 프로젝트 ID 로 교체
   (`eas init` 시 자동 채워짐)
4. `npm start` → Expo Go 로 첫 화면 확인

## 알려진 제약

* `expo-notifications` 의 일부 트리거는 Expo Go 에서 제한됨 (SDK 53+).
  실제 알림 동작은 development build / production build 에서 검증
* 음력 변환 라이브러리 `korean-lunar-calendar` 의 지원 범위(1391~2050년)를 벗어나는 날짜는 동작 보장 X
* `ymd` 모드는 사양에 따라 1년=360일 단순 계산 (정확한 달력 기반 계산은 별도 모드로 추가 가능)
