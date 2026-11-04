import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { TaxonomyKind } from '@/features/catalog';

export type MainTabParamList = {
  Catalog: undefined;
  Recognize: undefined;
  Progress: undefined;
  Profile: undefined;
  Admin: undefined;
};

export type RootStackParamList = {
  // Sin sesión (y como modal para un invitado que quiere su cuenta)
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  AccountCreated: { migrated: boolean };

  // Con sesión
  Tabs: NavigatorScreenParams<MainTabParamList> | undefined;
  RockDetail: { specimenId: string; name?: string };
  RecognitionResult: { analysisId: string };
  AnalysisHistory: undefined;
  AnalysisDetail: { analysisId: string };
  Collection: undefined;
  CollectionItem: { specimenId: string; name?: string };
  Achievements: undefined;
  EditProfile: undefined;
  MyFeedback: undefined;

  // Solo administradores
  AdminUsers: undefined;
  AdminUserDetail: { userId: string };
  AdminRocks: undefined;
  AdminRockForm: { rockId?: string };
  AdminTaxonomy: { kind: TaxonomyKind };
  AdminTaxonomyForm: { kind: TaxonomyKind; id?: number };
  AdminAchievements: undefined;
  AdminAchievementForm: { achievementId?: string };
  AdminRecognitions: undefined;
  AdminFeedback: undefined;
};

export type RootScreenProps<Screen extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  Screen
>;

export type TabScreenProps<Tab extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, Tab>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    // Así React Navigation tipa `useNavigation` en toda la app.
    interface RootParamList extends RootStackParamList {}
  }
}
