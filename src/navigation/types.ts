// ナビゲーションのルート型定義
import { NavigatorScreenParams } from '@react-navigation/native';

export type ListMode = 'search' | 'recruit' | 'favorites';

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  OpportunityDetail: { id: string };
  Auth: undefined;
  VendorProfile: { vendorId?: string } | undefined;
  OrganizerProfile: { organizerId: string };
  SalesReport: { opportunityId?: string } | undefined;
  VendorReview: { opportunityId?: string } | undefined;
  VendorApplication: { opportunityId: string };
  OrganizerApplications: undefined;
  OrganizerOpportunities: undefined;
  OrganizerOpportunityForm: { opportunityId?: string } | undefined;
  EditRequest: { opportunityId: string };
  UsageGuide: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: { mode?: ListMode; category?: string } | undefined;
  Recruit: { mode?: ListMode } | undefined;
  Favorites: { mode?: ListMode } | undefined;
  MyPage: undefined;
};
