import '../styles/portalExperience.css';
import React, { useState, useEffect } from "react";
import { useCollegeBranding } from '@/shared/hooks/useCollegeBranding';
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth, type UserRole } from '../../modules/auth/context/AuthContext';
import { useThemeMode } from "../contexts/ThemeProvider";
import { useTranslation } from "../contexts/LanguageProvider";
import LanguageSwitcher from "./LanguageSwitcher";
import VriddhiLogo from "./VriddhiLogo";
import type { TranslationKey } from "../i18n";
import FloatingAIChatWidget from "./FloatingAIChatWidget";
import PortalPageEnter from "./PortalPageEnter";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Divider,
  Badge,
  Tooltip,
  Menu,
  MenuItem,
  Chip,
  Collapse,
} from "@mui/material";
import {
  ChevronLeft,
  ChevronRight,
  Dashboard,
  People,
  School,
  Assessment,
  Settings,
  ExitToApp,
  Assignment,
  CalendarToday,
  TrendingUp,
  QuestionAnswer,
  Description,
  AdminPanelSettings,
  SupervisedUserCircle,
  Business,
  UploadFile,
  PersonAdd,
  ManageAccounts,
  AttachMoney,
  BarChart as BarChartIcon,
  CreditCard as CreditCardIcon,
  MonitorHeart as MonitorHeartIcon,
  LightMode,
  DarkMode,
  AccountBalance,
  CheckCircle,
  Badge as BadgeIcon,
  AutoAwesome,
  Campaign,
  FolderZip,
  NotificationsNone,
  SwapHoriz,
  ExpandMore,
  ExpandLess,
  RateReview,
  InstallMobile,
  Apps,
  Close as CloseIcon,
  LocalLibrary,
  Inventory2,
  ShoppingCart,
  Storefront,
  ReceiptLong,
  AssignmentTurnedIn,
  AccountBalanceWallet,
  Layers as LayersIcon,
} from "@mui/icons-material";
// No static Firestore import here. Layout is imported eagerly by every
// module's route table (src/modules/*/routes.tsx), which means anything it
// imports statically is preloaded before the login screen paints — and this
// component's only Firestore use is one college-name lookup that happens after
// sign-in. The import lives inside that effect instead, so the data SDK
// (Firestore, Storage, RTDB, Functions — ~213 kB gzip) stays out of the
// critical path. Same pattern in shared/components/ChangePasswordForm.tsx.
import { isPwaStandalone, requestPwaInstall } from '../pwa/install';
import { canAccessAdminPath, type AccessSettings } from '@/modules/auth/permissions';
import { useAccessSettings } from '@/modules/admin/hooks/useAccessSettings';
import { DRAWER_EXPANDED_WIDTH, DRAWER_COLLAPSED_WIDTH, NAV_LABEL_KEYS, navItems, collapsibleNavByRole, mobileTabsByRole, type MobileTab, type MobileNavItem, type MobileNavSection, filterNavForRole, isNavPathActive } from './layout/navConfig';
import { LayoutDrawerContent } from './LayoutDrawerContent';
import { LayoutTopBar } from './LayoutTopBar';
import { LayoutPhoneChrome } from './LayoutPhoneChrome';

interface LayoutProps {
  children?: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { data: collegeBranding } = useCollegeBranding(user?.collegeId);
  const { resolvedMode, toggleMode } = useThemeMode();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarNavId = React.useId();
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('vriddhi-sidebar-collapsed') === 'true';
  });
  const [collegeName, setCollegeName] = useState<string>('');
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  // Phone-only "More" sheet — the mobile answer to the desktop sidebar,
  // mirroring StudentMoreSheet on the student portal.
  const [moreOpen, setMoreOpen] = useState(false);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('vriddhi-sidebar-collapsed', String(next));
  };

  useEffect(() => {
    const loadCollegeName = async () => {
      if (!user?.collegeId) {
        setCollegeName('');
        return;
      }
      try {
        const [{ doc, getDoc }, { db }] = await Promise.all([
          import('firebase/firestore'),
          import('@/Firebase/data'),
        ]);
        const snap = await getDoc(doc(db, 'colleges', user.collegeId));
        if (snap.exists()) {
          const data = snap.data();
          setCollegeName(data.name || data.shortName || data.collegeName || '');
        }
      } catch (err) {
        console.error('[Layout] Failed to fetch college name:', err);
      }
    };
    loadCollegeName();
  }, [user?.collegeId]);

  const handleLogout = async () => {
    setUserMenuAnchor(null);
    setMoreOpen(false);
    await logout();
    navigate("/login");
  };

  const effectiveRole = user?.role || "admin";
  const singleOpenGroups = effectiveRole === "faculty" || effectiveRole === "superadmin";
  const showInstallApp = !isPwaStandalone();

  const filteredNav = React.useMemo(() => {
    const seen = new Set<string>();
    return navItems
      .filter(item => item.roles.includes(effectiveRole))
      .filter(item => {
        if (seen.has(item.path)) return false;
        seen.add(item.path);
        return true;
      });
  }, [effectiveRole]);

  // ─── Collapsible groups ────────────────────────────────────────────────────
  // Faculty and Super Admin use a single-open accordion so menus do not
  // accumulate as they navigate. Other portals retain their multi-open
  // behaviour. Deep links reveal the owning group, which can still be closed.
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set());
  const pathname = location.pathname;

  const navLabel = (label: string) =>
    NAV_LABEL_KEYS[label] ? t(NAV_LABEL_KEYS[label]) : label;

  const { access } = useAccessSettings();
  const collapsibleNav = React.useMemo(
    () => filterNavForRole(collapsibleNavByRole[effectiveRole], effectiveRole as UserRole, access),
    [effectiveRole, access]
  );

  // Super Admin includes list/create/import paths with shared prefixes. Only
  // the most specific destination is current (not both Students and Import).
  const activeSuperadminPath = React.useMemo(() => {
    if (effectiveRole !== "superadmin" || !collapsibleNav) return undefined;
    const current = pathname === "/superadmin" ? "/superadmin/dashboard" : pathname;
    return collapsibleNav.flatMap((entry) => entry.kind === "link" ? [entry.path] : entry.children.map((child) => child.path))
      .filter((path) => isNavPathActive(current, path))
      .sort((a, b) => b.length - a.length)[0];
  }, [collapsibleNav, effectiveRole, pathname]);
  const isSidebarPathActive = (path: string) => effectiveRole === "superadmin"
    ? activeSuperadminPath === path : isNavPathActive(pathname, path);

  const activeGroup = React.useMemo(() => {
    if (!collapsibleNav) return null;
    return (
      collapsibleNav.find(
        (entry) =>
          entry.kind === "group" &&
          entry.children.some((child) => isNavPathActive(pathname, child.path))
      ) ?? null
    );
  }, [collapsibleNav, pathname]);

  const activeGroupLabel = activeGroup?.kind === "group" ? activeGroup.label : null;
  useEffect(() => {
    if (singleOpenGroups) {
      setOpenGroups(new Set(activeGroupLabel ? [activeGroupLabel] : []));
    } else if (activeGroupLabel) {
      setOpenGroups((prev) =>
        prev.has(activeGroupLabel) ? prev : new Set(prev).add(activeGroupLabel)
      );
    }
  }, [activeGroupLabel, effectiveRole, pathname, singleOpenGroups]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => {
      if (singleOpenGroups) {
        return new Set(prev.has(label) ? [] : [label]);
      }
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const followNavPath = (path: string) => {
    navigate(path);
    setMoreOpen(false);
  };

  // ─── Phone chrome derivations ──────────────────────────────────────────────
  // Tabs fall back to the role's first few destinations if a role ever gains
  // no dedicated entry above, so the bar (and its More sheet) never vanishes.
  const mobileTabs: MobileTab[] = React.useMemo(() => {
    const predefined = mobileTabsByRole[effectiveRole];
    if (predefined) return predefined;
    return filteredNav.slice(0, 4).map((item) => ({
      label: item.label,
      path: item.path,
      icon: item.icon,
    }));
  }, [effectiveRole, filteredNav]);

  const isMobileTabActive = (tab: MobileTab) =>
    [tab.path, ...(tab.aliases ?? [])].some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    );

  /** Title shown in the phone top bar: the page the user is on. */
  const pageTitle = React.useMemo(() => {
    const candidates: { path: string; label: string }[] = [];
    if (collapsibleNav) {
      for (const entry of collapsibleNav) {
        if (entry.kind === 'link') candidates.push({ path: entry.path, label: entry.label });
        else for (const child of entry.children) candidates.push({ path: child.path, label: child.label });
      }
    } else {
      for (const item of filteredNav) candidates.push({ path: item.path, label: item.label });
    }
    const matched = candidates
      .filter((c) => pathname === c.path || pathname.startsWith(`${c.path}/`))
      .sort((a, b) => b.path.length - a.path.length)[0];
    if (matched) return navLabel(matched.label);
    const dash = candidates.find((c) => c.path.endsWith('/dashboard'));
    if (dash) return navLabel(dash.label);
    return collegeName || t('brand.academicManagement');
    // navLabel closes over t; both are stable per language.
  }, [collapsibleNav, filteredNav, pathname, collegeName, navLabel, t]);

  /**
   * Sections rendered as tiles inside the More sheet: the role's whole nav
   * (collapsible groups, or flat items bucketed by their section), minus the
   * paths that already own a bottom-bar tab — a tile that repeats the tab the
   * user just tapped is a dead end. Alias paths are active-state only, so
   * e.g. "Mark Student Attendance" stays reachable from the sheet even
   * though the Attendance tab lights up on it.
   */
  const mobileNavSections: MobileNavSection[] = React.useMemo(() => {
    const tabPaths = new Set(mobileTabs.map((tab) => tab.path));
    const sections: MobileNavSection[] = [];
    if (collapsibleNav) {
      const loose: MobileNavItem[] = [];
      for (const entry of collapsibleNav) {
        if (entry.kind === 'link') {
          if (!tabPaths.has(entry.path)) {
            loose.push({ label: entry.label, path: entry.path, icon: entry.icon });
          }
        } else {
          const items = entry.children
            .filter((child) => !tabPaths.has(child.path))
            .map((child) => ({ label: child.label, path: child.path, icon: child.icon }));
          if (items.length > 0) sections.push({ label: navLabel(entry.label), items });
        }
      }
      if (loose.length > 0) sections.push({ label: 'Menu', items: loose });
    } else {
      const order: string[] = [];
      const bySection = new Map<string, MobileNavItem[]>();
      for (const item of filteredNav) {
        if (tabPaths.has(item.path)) continue;
        const key = item.section || 'Menu';
        if (!bySection.has(key)) {
          bySection.set(key, []);
          order.push(key);
        }
        bySection.get(key)!.push({ label: item.label, path: item.path, icon: item.icon });
      }
      for (const key of order) sections.push({ label: key, items: bySection.get(key)! });
    }
    return sections;
  }, [collapsibleNav, filteredNav, mobileTabs, navLabel]);

  // Any route change closes the sheet — tapping a tile should land on the
  // page, not on a menu that is still covering it.
  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  // While the sheet is open the page behind it must not scroll (same
  // behaviour as the student "More" sheet).
  useEffect(() => {
    if (!moreOpen || typeof document === 'undefined') return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "superadmin": return { bg: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300", label: t("role.superadmin") };
      // Admin IS a department HOD now: same badge, same portal title
      // ("Head of Dept Portal"), same nav and department scoping as `hod`.
      case "admin":
      case "hod": return { bg: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300", label: t("role.hod") };
      case "principal": return { bg: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300", label: t("role.principal") };
      case "mentor": return { bg: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300", label: t("role.mentor") };
      case "faculty": return { bg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300", label: t("role.faculty") };
      case "accounts": return { bg: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300", label: "Accounts" };
      case "operations": return { bg: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300", label: "Operations" };
      default: return { bg: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200", label: role };
    }
  };

  const currentRoleInfo = getRoleBadgeColor(effectiveRole);

  const drawerWidth = collapsed ? DRAWER_COLLAPSED_WIDTH : DRAWER_EXPANDED_WIDTH;

  // Keep Super Admin's small selected labels legible in both themes while
  // respecting the saved accent. Other portals retain their existing palette.
  const sidebarAccentText = effectiveRole === "superadmin"
    ? resolvedMode === "dark" ? "primary.light" : "rgb(var(--accent-800))"
    : "primary.main";
  const sidebarSelectedBg = effectiveRole === "superadmin" ? "rgb(var(--accent-800))" : "primary.main";
  const sidebarSelectedHoverBg = effectiveRole === "superadmin" ? "rgb(var(--accent-900))" : "primary.dark";
  const sidebarDangerText = effectiveRole === "superadmin"
    ? resolvedMode === "dark" ? "error.light" : "error.dark"
    : "error.main";

  return (
    <Box sx={{ display: "flex", width: "100%", minWidth: 0, minHeight: "100vh", bgcolor: "background.default" }}>
      <LayoutTopBar
        drawerWidth={drawerWidth}
        pageTitle={pageTitle}
        user={user}
        currentRoleInfo={currentRoleInfo}
        effectiveRole={effectiveRole}
        handleLogout={handleLogout}
        resolvedMode={resolvedMode}
        showInstallApp={showInstallApp}
        collapsed={collapsed}
        toggleCollapse={toggleCollapse}
        toggleMode={toggleMode}
        collegeBranding={collegeBranding}
        collegeName={collegeName}
        userMenuAnchor={userMenuAnchor}
        setUserMenuAnchor={setUserMenuAnchor}
        t={t}
      />

      {/* ─── Drawer Navigation ─── */}
      <Box
        component="nav"
        sx={{
          width: { md: drawerWidth },
          flexShrink: { md: 0 },
          transition: (theme) => theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {/* Desktop Permanent Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              borderRight: "1px solid",
              borderColor: "divider",
              overflowX: "hidden",
              transition: (theme) => theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
              }),
            },
          }}
          open
        >
          <LayoutDrawerContent
            collapsed={collapsed}
            toggleCollapse={toggleCollapse}
            user={user}
            currentRoleInfo={currentRoleInfo}
            collegeName={collegeName}
            collapsibleNav={collapsibleNav}
            filteredNav={filteredNav}
            effectiveRole={effectiveRole}
            followNavPath={followNavPath}
            handleLogout={handleLogout}
            isSidebarPathActive={isSidebarPathActive}
            navLabel={navLabel}
            openGroups={openGroups}
            setOpenGroups={setOpenGroups}
            pathname={pathname}
            resolvedMode={resolvedMode}
            showInstallApp={showInstallApp}
            sidebarAccentText={sidebarAccentText}
            sidebarDangerText={sidebarDangerText}
            sidebarNavId={sidebarNavId}
            sidebarSelectedBg={sidebarSelectedBg}
            sidebarSelectedHoverBg={sidebarSelectedHoverBg}
            t={t}
            toggleGroup={toggleGroup}
            toggleMode={toggleMode}
          />
        </Drawer>
      </Box>

      {/* ─── Main Content Area ─── */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minWidth: 0,
          maxWidth: "100%",
          minHeight: "100vh",
          // Clear the fixed header (plus the notch inset on phones) and, on
          // phones, the bottom tab bar — same offsets the student layout uses.
          pt: { xs: "calc(64px + env(safe-area-inset-top))", md: "64px" },
          pb: { xs: "calc(64px + env(safe-area-inset-bottom))", md: 0 },
          bgcolor: "background.default",
          overflow: "auto",
          transition: (theme) => theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <div className="p-3 sm:p-6 lg:p-8 max-w-[1600px] mx-auto min-w-0" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          {/* Staff surfaces use one shared layout, so the entrance lands here
              once rather than in each portal. */}
          <PortalPageEnter>{children || <Outlet />}</PortalPageEnter>
        </div>
      </Box>

      <LayoutPhoneChrome
        mobileTabs={mobileTabs}
        isMobileTabActive={isMobileTabActive}
        followNavPath={followNavPath}
        navLabel={navLabel}
        t={t}
        moreOpen={moreOpen}
        setMoreOpen={setMoreOpen}
        mobileNavSections={mobileNavSections}
        currentRoleInfo={currentRoleInfo}
        handleLogout={handleLogout}
        resolvedMode={resolvedMode}
        showInstallApp={showInstallApp}
        toggleMode={toggleMode}
        user={user}
        collegeName={collegeName}
      />
      {/* ─── Global Multi-Role AI Assistant ─── */}
      <FloatingAIChatWidget />
    </Box>
  );
};

export default Layout;

