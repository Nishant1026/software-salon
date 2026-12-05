import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import BottomNavigation from '../components/BottomNavigation';
import MobileStageWrapper from '../components/MobileStageWrapper';
import ScreenShowcaseModal from '../components/ScreenShowcaseModal';
import { COLORS } from '../constants/theme';
import { useSalonData } from '../context/SalonDataContext';

// Auth UI Screens
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpVerificationScreen from '../screens/auth/OtpVerificationScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import SignupScreen from '../screens/auth/SignupScreen';

// Onboarding & Splash
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import SplashScreen from '../screens/splash/SplashScreen';

// Customer Screens
import BookingConfirmationScreen from '../screens/customer/BookingConfirmationScreen';
import BookingsScreen from '../screens/customer/BookingsScreen';
import ExploreScreen from '../screens/customer/ExploreScreen';
import FavoritesScreen from '../screens/customer/FavoritesScreen';
import HomeScreen from '../screens/customer/HomeScreen';
import LiveQueueScreen from '../screens/customer/LiveQueueScreen';
import NotificationsScreen from '../screens/customer/NotificationsScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';
import SalonDetailsScreen from '../screens/customer/SalonDetailsScreen';
import ServiceSelectionScreen from '../screens/customer/ServiceSelectionScreen';

// Owner Screens
import OwnerAppointmentsScreen from '../screens/owner/OwnerAppointmentsScreen';
import OwnerDashboardScreen from '../screens/owner/OwnerDashboardScreen';
import OwnerManageScreen from '../screens/owner/OwnerManageScreen';
import OwnerQueueScreen from '../screens/owner/OwnerQueueScreen';
import OwnerRegisterSalonScreen from '../screens/owner/OwnerRegisterSalonScreen';

const CUSTOMER_TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'Explore', label: 'Explore', icon: 'search-outline', activeIcon: 'search' },
  { key: 'Bookings', label: 'Bookings', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'Favorites', label: 'Favorites', icon: 'heart-outline', activeIcon: 'heart' },
  { key: 'Profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const OWNER_TABS = [
  { key: 'Dashboard', label: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'Appointments', label: 'Appointments', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'Services', label: 'Services', icon: 'cut-outline', activeIcon: 'cut' },
  { key: 'Profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const STACK_SCREENS = {
  SalonDetails: SalonDetailsScreen,
  ServiceSelection: ServiceSelectionScreen,
  LiveQueue: LiveQueueScreen,
  BookingConfirmation: BookingConfirmationScreen,
  Notifications: NotificationsScreen,
  OwnerQueue: OwnerQueueScreen,
  OwnerRegisterSalon: OwnerRegisterSalonScreen,
};

const AUTH_SCREENS = {
  Login: LoginScreen,
  Signup: SignupScreen,
  OtpVerification: OtpVerificationScreen,
  ForgotPassword: ForgotPasswordScreen,
  ResetPassword: ResetPasswordScreen,
};

export default function AppNavigator() {
  const {
    appMode,
    setAppMode,
    salons,
    queueEntries,
    bookings,
    activeUserQueueEntry,
  } = useSalonData();

  // Sequential UI showcase stage: 'splash' -> 'onboarding' -> 'auth' -> 'app'
  const [flowStage, setFlowStage] = useState('splash');
  const [authStack, setAuthStack] = useState([{ name: 'Login', params: {} }]);
  const [showcaseOpen, setShowcaseOpen] = useState(false);

  const [customerTab, setCustomerTab] = useState('Home');
  const [exploreParams, setExploreParams] = useState({});
  const [ownerTab, setOwnerTab] = useState('Dashboard');
  const [stack, setStack] = useState([]);

  useEffect(() => {
    if (flowStage !== 'splash') return undefined;
    const timer = setTimeout(() => {
      setFlowStage('onboarding');
    }, 2400);
    return () => clearTimeout(timer);
  }, [flowStage]);

  useEffect(() => {
    setStack([]);
  }, [appMode]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showcaseOpen) {
        setShowcaseOpen(false);
        return true;
      }

      if (flowStage === 'auth') {
        if (authStack.length > 1) {
          setAuthStack((p) => p.slice(0, -1));
        } else {
          setFlowStage('onboarding');
        }
        return true;
      }

      if (flowStage === 'app') {
        if (stack.length > 0) {
          setStack((p) => p.slice(0, -1));
          return true;
        }
        if (appMode === 'customer' && customerTab !== 'Home') {
          setCustomerTab('Home');
          return true;
        }
        if (appMode === 'owner' && ownerTab !== 'Dashboard') {
          setOwnerTab('Dashboard');
          return true;
        }
      }
      return false;
    });
    return () => sub.remove();
  }, [showcaseOpen, flowStage, authStack.length, stack.length, appMode, customerTab, ownerTab]);

  const navigation = {
    navigate: (name, params = {}) => {
      setStack((prev) => [...prev, { name, params }]);
    },
    replace: (name, params = {}) => {
      setStack((prev) =>
        prev.length > 0
          ? [...prev.slice(0, -1), { name, params }]
          : [{ name, params }]
      );
    },
    goBack: () => {
      setStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
    },
    popToTop: () => {
      setStack([]);
    },
  };

  function handleSwitchCustomerTab(tabKey, params = {}) {
    if (tabKey === 'Explore') {
      setExploreParams(params);
    }
    setCustomerTab(tabKey);
  }

  function handleJumpToScreen(screenId) {
    if (screenId === 'Splash') {
      setFlowStage('splash');
      return;
    }
    if (screenId === 'Onboarding') {
      setFlowStage('onboarding');
      return;
    }

    if (AUTH_SCREENS[screenId]) {
      setAuthStack([
        {
          name: screenId,
          params:
            screenId === 'OtpVerification'
              ? { mode: 'signup', displayContact: '+91 98765 43210' }
              : {},
        },
      ]);
      setFlowStage('auth');
      return;
    }

    const defaultSalonId = salons[0]?.id || 'salon-urban';
    const defaultQueueEntry = activeUserQueueEntry || queueEntries[0];

    // Customer Tabs
    const customerTabMap = {
      CustomerHome: 'Home',
      CustomerExplore: 'Explore',
      CustomerBookings: 'Bookings',
      CustomerFavorites: 'Favorites',
      CustomerProfile: 'Profile',
    };
    if (customerTabMap[screenId]) {
      setAppMode('customer');
      setStack([]);
      setCustomerTab(customerTabMap[screenId]);
      setFlowStage('app');
      return;
    }

    // Owner Tabs
    const ownerTabMap = {
      OwnerDashboard: 'Dashboard',
      OwnerAppointments: 'Appointments',
      OwnerManage: 'Services',
    };
    if (ownerTabMap[screenId]) {
      setAppMode('owner');
      setStack([]);
      setOwnerTab(ownerTabMap[screenId]);
      setFlowStage('app');
      return;
    }

    // Owner Stack
    if (screenId === 'OwnerQueue' || screenId === 'OwnerRegisterSalon') {
      setAppMode('owner');
      setStack([{ name: screenId, params: {} }]);
      setFlowStage('app');
      return;
    }

    // Customer Stack
    const stackParams =
      screenId === 'SalonDetails' || screenId === 'ServiceSelection'
        ? { salonId: defaultSalonId }
        : screenId === 'BookingConfirmation'
        ? { bookingId: bookings[0]?.id }
        : screenId === 'LiveQueue'
        ? {
            entryId: defaultQueueEntry?.id,
            salonId: defaultQueueEntry?.salonId || defaultSalonId,
          }
        : {};

    setAppMode('customer');
    setCustomerTab('Home');
    setStack([{ name: screenId, params: stackParams }]);
    setFlowStage('app');
  }

  let content = null;

  if (flowStage === 'splash') {
    content = <SplashScreen onFinish={() => setFlowStage('onboarding')} />;
  } else if (flowStage === 'onboarding') {
    content = (
      <OnboardingScreen
        onReplaySplash={() => setFlowStage('splash')}
        onComplete={() => {
          setAuthStack([{ name: 'Login', params: {} }]);
          setFlowStage('auth');
        }}
      />
    );
  } else if (flowStage === 'auth') {
    const authNav = {
      navigate: (name, params = {}) =>
        setAuthStack((prev) => [...prev, { name, params }]),
      goBack: () => {
        if (authStack.length > 1) {
          setAuthStack((prev) => prev.slice(0, -1));
        } else {
          setFlowStage('onboarding');
        }
      },
      reset: (name, params = {}) => setAuthStack([{ name, params }]),
      enterHome: () => {
        setCustomerTab('Home');
        setStack([]);
        setFlowStage('app');
      },
    };

    const currentAuth = authStack[authStack.length - 1] || { name: 'Login', params: {} };
    const AuthScreen = AUTH_SCREENS[currentAuth.name] || LoginScreen;

    content = (
      <AuthScreen
        navigation={authNav}
        route={{ params: currentAuth.params }}
        onOpenAllScreens={() => setShowcaseOpen(true)}
        onEnterHome={() => {
          setCustomerTab('Home');
          setStack([]);
          setFlowStage('app');
        }}
      />
    );
  } else if (stack.length > 0) {
    const currentRoute = stack[stack.length - 1];
    const StackScreen = STACK_SCREENS[currentRoute.name];
    if (StackScreen) {
      content = (
        <StackScreen
          navigation={navigation}
          route={{ params: currentRoute.params }}
          onSwitchTab={
            appMode === 'owner' ? setOwnerTab : handleSwitchCustomerTab
          }
        />
      );
    }
  } else if (appMode === 'owner') {
    content = (
      <View style={styles.flex1}>
        <View style={styles.flex1}>
          {ownerTab === 'Dashboard' ? (
            <OwnerDashboardScreen
              navigation={navigation}
              onSwitchTab={setOwnerTab}
              onOpenAllScreens={() => setShowcaseOpen(true)}
            />
          ) : ownerTab === 'Appointments' ? (
            <OwnerAppointmentsScreen navigation={navigation} />
          ) : ownerTab === 'Services' ? (
            <OwnerManageScreen
              key="owner-services"
              navigation={navigation}
              initialSection="services"
            />
          ) : (
            <OwnerManageScreen
              key="owner-profile"
              navigation={navigation}
              initialSection="profile"
            />
          )}
        </View>
        <BottomNavigation
          tabs={OWNER_TABS}
          activeTab={ownerTab}
          onSelectTab={setOwnerTab}
        />
      </View>
    );
  } else {
    const upcomingCount =
      bookings.filter((b) => b.status === 'upcoming' || b.status === 'confirmed')
        .length + (activeUserQueueEntry ? 1 : 0);

    const customerTabsWithBadges = CUSTOMER_TABS.map((t) =>
      t.key === 'Bookings' ? { ...t, badge: upcomingCount } : t
    );

    content = (
      <View style={styles.flex1}>
        <View style={styles.flex1}>
          {customerTab === 'Home' ? (
            <HomeScreen
              navigation={navigation}
              onSwitchTab={handleSwitchCustomerTab}
              onOpenAllScreens={() => setShowcaseOpen(true)}
            />
          ) : customerTab === 'Explore' ? (
            <ExploreScreen
              navigation={navigation}
              routeParams={exploreParams}
            />
          ) : customerTab === 'Bookings' ? (
            <BookingsScreen
              navigation={navigation}
              onSwitchTab={handleSwitchCustomerTab}
            />
          ) : customerTab === 'Favorites' ? (
            <FavoritesScreen
              navigation={navigation}
              onSwitchTab={handleSwitchCustomerTab}
            />
          ) : (
            <ProfileScreen
              navigation={navigation}
              onSwitchTab={handleSwitchCustomerTab}
              onOpenAllScreens={() => setShowcaseOpen(true)}
              onOpenAuthPreview={() => {
                setAuthStack([{ name: 'Login', params: {} }]);
                setFlowStage('auth');
              }}
              onReplayOnboarding={() => setFlowStage('splash')}
            />
          )}
        </View>
        <BottomNavigation
          tabs={customerTabsWithBadges}
          activeTab={customerTab}
          onSelectTab={handleSwitchCustomerTab}
        />
      </View>
    );
  }

  return (
    <MobileStageWrapper>
      <View style={styles.flex1}>
        <StatusBar style="light" backgroundColor={COLORS.background} />
        {content}
        <ScreenShowcaseModal
          visible={showcaseOpen}
          onClose={() => setShowcaseOpen(false)}
          onSelectScreen={handleJumpToScreen}
        />
      </View>
    </MobileStageWrapper>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
