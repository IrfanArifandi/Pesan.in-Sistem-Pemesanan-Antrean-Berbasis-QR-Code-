import React, { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { isValidVenueId } from './data/venues';
import VenueSelectorView from './components/selector/VenueSelectorView';
import RoleSwitcherBar, { GlobalFeedbackLayer } from './components/common/RoleSwitcherBar';
import CustomerView from './components/customer/CustomerView';
import CashierView from './components/cashier/CashierView';
import KitchenView from './components/kitchen/KitchenView';
import QueueDisplayView from './components/queue/QueueDisplayView';
import AdminView from './components/admin/AdminView';
import StaffLoginView from './components/auth/StaffLoginView';

const STAFF_ROUTES = ['kasir', 'dapur', 'antrean', 'admin'];
const LAST_VENUE_KEY = 'pesanin_last_venue_v2';

function staffAuthKeyFor(venueId) {
  return `pesanin_staff_auth_v2_${venueId}`;
}

function getLastVenue() {
  try {
    const saved = localStorage.getItem(LAST_VENUE_KEY);
    return isValidVenueId(saved) ? saved : 'cafe';
  } catch {
    return 'cafe';
  }
}

function saveLastVenue(venueId) {
  try {
    localStorage.setItem(LAST_VENUE_KEY, venueId);
  } catch {
    // ignore
  }
}

function resolveRouteFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const mejaParam = params.get('meja');
  const roleParam = params.get('role');
  const venueParam = params.get('venue');
  const segments = window.location.pathname
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
    .split('/')
    .filter(Boolean);

  // Root or /pilih -> show Venue Selector unless ?meja= or ?venue= is specified
  if (segments.length === 0 || segments[0] === 'pilih') {
    if (mejaParam) {
      const targetVenue = isValidVenueId(venueParam) ? venueParam : getLastVenue();
      return { area: 'customer', venueId: targetVenue, staffRole: null };
    }
    if (isValidVenueId(venueParam)) {
      if (roleParam && STAFF_ROUTES.includes(roleParam)) {
        return { area: 'staff', venueId: venueParam, staffRole: roleParam };
      }
      return { area: 'customer', venueId: venueParam, staffRole: null };
    }
    return { area: 'selector', venueId: null, staffRole: null };
  }

  // Venue-prefixed routes: /{venueId}[/staff|login|kasir|dapur|antrean|admin]
  if (isValidVenueId(segments[0])) {
    const venueId = segments[0];
    const sub = segments[1];

    if (mejaParam && !sub) {
      return { area: 'customer', venueId, staffRole: null };
    }
    if (sub === 'staff' || sub === 'login') {
      return { area: 'staff', venueId, staffRole: 'admin' };
    }
    if (sub && STAFF_ROUTES.includes(sub)) {
      return { area: 'staff', venueId, staffRole: sub };
    }
    if (roleParam && STAFF_ROUTES.includes(roleParam)) {
      return { area: 'staff', venueId, staffRole: roleParam };
    }
    return { area: 'customer', venueId, staffRole: null };
  }

  // Legacy unprefixed staff routes -> fallback to last venue
  const fallbackVenue = getLastVenue();
  if (segments[0] === 'staff' || segments[0] === 'login') {
    return { area: 'staff', venueId: fallbackVenue, staffRole: 'admin' };
  }
  if (STAFF_ROUTES.includes(segments[0])) {
    return { area: 'staff', venueId: fallbackVenue, staffRole: segments[0] };
  }

  return { area: 'selector', venueId: null, staffRole: null };
}

function loadStaffAuth(venueId) {
  if (!venueId) return null;
  try {
    const raw = localStorage.getItem(staffAuthKeyFor(venueId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.allowedTabs)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function VenueShell({ route, navigateTo }) {
  const { venueId, venue, setTableNumber, showToast } = useStore();
  const [staffUser, setStaffUser] = useState(() => loadStaffAuth(venueId));
  const [kioskMode, setKioskMode] = useState(false);

  useEffect(() => {
    setStaffUser(loadStaffAuth(venueId));
    setKioskMode(false);
  }, [venueId]);

  const handleOpenStaffPortal = () => {
    setKioskMode(false);
    const targetRole = staffUser?.defaultTab || 'admin';
    navigateTo(`/${venueId}/${targetRole}`, {
      area: 'staff',
      venueId,
      staffRole: targetRole,
    });
  };

  const handleBackToCustomer = () => {
    setKioskMode(false);
    navigateTo(`/${venueId}`, { area: 'customer', venueId, staffRole: null });
  };

  const handleChangeVenue = () => {
    setKioskMode(false);
    navigateTo('/', { area: 'selector', venueId: null, staffRole: null });
  };

  const handleLoginSuccess = (userObj) => {
    setStaffUser(userObj);
    try {
      localStorage.setItem(staffAuthKeyFor(venueId), JSON.stringify(userObj));
    } catch {
      // ignore
    }
    const requested = route.staffRole;
    const nextRole =
      requested && userObj.allowedTabs.includes(requested)
        ? requested
        : userObj.defaultTab;
    navigateTo(`/${venueId}/${nextRole}`, {
      area: 'staff',
      venueId,
      staffRole: nextRole,
    });
  };

  const handleLogout = () => {
    setStaffUser(null);
    try {
      localStorage.removeItem(staffAuthKeyFor(venueId));
    } catch {
      // ignore
    }
    showToast(`Anda telah keluar dari Portal Staf ${venue.label}`, 'info');
    navigateTo(`/${venueId}/admin`, { area: 'staff', venueId, staffRole: 'admin' });
  };

  const handleOpenTablePreview = (tableNum) => {
    setTableNumber(tableNum);
    navigateTo(`/${venueId}?meja=${tableNum}`, {
      area: 'customer',
      venueId,
      staffRole: null,
    });
  };

  // Customer QR Ordering View
  if (route.area === 'customer') {
    return (
      <div
        className="min-h-dvh flex flex-col no-print"
        style={{ backgroundColor: venue.pageBg }}
      >
        <GlobalFeedbackLayer />
        <CustomerView
          kioskMode={kioskMode}
          onToggleKiosk={() => setKioskMode((k) => !k)}
          onOpenStaffPortal={handleOpenStaffPortal}
          onChangeVenue={handleChangeVenue}
        />
      </div>
    );
  }

  // Staff Login Gate for this venue
  if (!staffUser) {
    return (
      <div
        className="min-h-dvh flex flex-col no-print"
        style={{ backgroundColor: venue.pageBg }}
      >
        <GlobalFeedbackLayer />
        <StaffLoginView
          onLoginSuccess={handleLoginSuccess}
          onBackToCustomer={handleBackToCustomer}
          onChangeVenue={handleChangeVenue}
        />
      </div>
    );
  }

  const activeStaffRole = staffUser.allowedTabs.includes(route.staffRole)
    ? route.staffRole
    : staffUser.defaultTab;

  return (
    <div
      className="min-h-dvh flex flex-col no-print"
      style={{ backgroundColor: venue.pageBg }}
    >
      <GlobalFeedbackLayer />
      <RoleSwitcherBar
        activeRole={activeStaffRole}
        staffUser={staffUser}
        onChangeRole={(r) =>
          navigateTo(`/${venueId}/${r}`, { area: 'staff', venueId, staffRole: r })
        }
        onLogout={handleLogout}
        onOpenCustomerView={handleBackToCustomer}
        onChangeVenue={handleChangeVenue}
      />

      {activeStaffRole === 'kasir' && <CashierView />}
      {activeStaffRole === 'dapur' && <KitchenView />}
      {activeStaffRole === 'antrean' && <QueueDisplayView />}
      {activeStaffRole === 'admin' && (
        <AdminView onOpenTablePreview={handleOpenTablePreview} />
      )}
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => resolveRouteFromLocation());

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (url, nextRoute) => {
    if (nextRoute.venueId) {
      saveLastVenue(nextRoute.venueId);
    }
    try {
      window.history.pushState({}, '', url);
    } catch {
      // ignore
    }
    setRoute(nextRoute);
  };

  if (route.area === 'selector' || !route.venueId) {
    return (
      <VenueSelectorView
        onSelectStaff={(venueId) =>
          navigateTo(`/${venueId}/admin`, {
            area: 'staff',
            venueId,
            staffRole: 'admin',
          })
        }
        onSelectCustomer={(venueId) =>
          navigateTo(`/${venueId}`, {
            area: 'customer',
            venueId,
            staffRole: null,
          })
        }
      />
    );
  }

  return (
    <StoreProvider venueId={route.venueId}>
      <VenueShell route={route} navigateTo={navigateTo} />
    </StoreProvider>
  );
}
