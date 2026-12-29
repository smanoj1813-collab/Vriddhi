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

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "background.paper" }}>
      {/* Brand Header */}
      <Box
        sx={{
          height: 64,
          px: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Link
          to="/"
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}
          aria-label={collapsed ? "Vriddhi Institutions" : `Vriddhi Institutions — ${t("brand.subtitle")}`}
        >
          {collapsed ? (
            <VriddhiLogo variant="mark" height={34} reverse={resolvedMode === "dark"} className="shrink-0" />
          ) : (
            <VriddhiLogo variant="horizontal" height={34} reverse={resolvedMode === "dark"} className="shrink-0" />
          )}
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-wide uppercase truncate">
                {t("brand.subtitle")}
              </span>
            </div>
          )}
        </Link>

        {/* Desktop Collapse Toggle */}
        <Box sx={{ display: { xs: "none", md: "block" } }}>
          <IconButton
            size="small"
            aria-label={t(collapsed ? "nav.expandSidebar" : "nav.collapseSidebar")}
            onClick={toggleCollapse}
            sx={{
              color: "text.secondary",
              bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              '&:hover': { bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
            }}
          >
            {collapsed ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
          </IconButton>
        </Box>
      </Box>

      {/* College & Profile Mini-Banner */}
      {!collapsed && (
        <Box
          sx={{
            p: 2,
            mx: 1.5,
            my: 1.5,
            borderRadius: 2.5,
            bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(13, 148, 136, 0.04)',
            border: '1px solid',
            borderColor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(13, 148, 136, 0.12)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            src={user?.avatar || undefined}
            sx={{
              width: 38,
              height: 38,
              bgcolor: 'primary.main',
              fontWeight: 700,
              fontSize: 15,
              boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)',
            }}
          >
            {user?.name?.charAt(0) || user?.displayName?.charAt(0) || 'U'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 700, color: "text.primary", fontSize: '0.85rem' }}>
              {user?.name || user?.displayName || 'Faculty User'}
            </Typography>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md ${currentRoleInfo.bg}`}>
                {currentRoleInfo.label}
              </span>
            </div>
            {collegeName && (
              <Typography variant="caption" sx={{ color: "text.secondary", display: "block", mt: 0.5, fontSize: '11px', fontWeight: 500 }} noWrap>
                {collegeName}
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* Navigation Links */}
      <List sx={{ flex: 1, overflowY: "auto", px: 1, py: 1 }}>
        {collapsibleNav ? (
          <>
            {/* Grouped roles: collapsible master groups.
                Navigation-only reorganisation — every path lives in the role's
                routes file unchanged. */}
            {collapsibleNav.map((entry, index) => {
              if (entry.kind === "link") {
                const isActive =
                  isSidebarPathActive(entry.path) ||
                  (pathname === "/faculty" && entry.path === "/faculty/dashboard");
                return (
                  <ListItem key={entry.path} disablePadding sx={{ mb: 0.5 }}>
                    <Tooltip title={collapsed ? navLabel(entry.label) : ""} placement="right" arrow>
                      <ListItemButton
                        className="portal-motion-target"
                        onClick={() => followNavPath(entry.path)}
                        selected={isActive}
                        aria-current={isActive ? "page" : undefined}
                        sx={{
                          borderRadius: 2,
                          justifyContent: collapsed ? "center" : "flex-start",
                          px: collapsed ? 1.5 : 2,
                          py: 1,
                          minHeight: 44,
                          transition: "all 0.15s ease",
                          "&.Mui-selected": {
                            bgcolor: sidebarSelectedBg,
                            color: "#ffffff",
                            boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                            "&:hover": { bgcolor: sidebarSelectedHoverBg },
                            "& .MuiListItemIcon-root": { color: "#ffffff" },
                            "& .MuiTypography-root": { fontWeight: 600 },
                          },
                          "&:hover": {
                            bgcolor: resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                          },
                        }}
                      >
                        <ListItemIcon
                          className="portal-interactive-icon"
                          sx={{
                            minWidth: collapsed ? "auto" : 36,
                            color: isActive ? "#ffffff" : "text.secondary",
                            justifyContent: "center",
                          }}
                        >
                          {entry.icon}
                        </ListItemIcon>
                        {!collapsed && (
                          <ListItemText
                            primary={
                              <Typography
                                variant="body2"
                                sx={{
                                  fontSize: "0.875rem",
                                  fontWeight: isActive ? 600 : 500,
                                  color: isActive ? "#ffffff" : "text.primary",
                                }}
                              >
                                {navLabel(entry.label)}
                              </Typography>
                            }
                          />
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                );
              }

              const isGroupActive = entry.children.some((child) =>
                isSidebarPathActive(child.path)
              );
              const isOpen = openGroups.has(entry.label);
              const groupButtonId = `${sidebarNavId}-group-${index}`;
              const groupPanelId = `${groupButtonId}-panel`;

              return (
                <Box component="li" key={entry.label} sx={{ listStyle: "none" }}>
                  <ListItem component="div" disablePadding sx={{ mb: 0.5 }}>
                    <Tooltip title={collapsed ? navLabel(entry.label) : ""} placement="right" arrow>
                      <ListItemButton
                        className="portal-motion-target"
                        id={groupButtonId}
                        aria-label={navLabel(entry.label)}
                        onClick={() => {
                          if (collapsed && effectiveRole === "superadmin") {
                            // A compact-rail group reveals its choices instead
                            // of unexpectedly navigating to the first child.
                            toggleCollapse();
                            setOpenGroups(new Set([entry.label]));
                          } else if (collapsed) {
                            followNavPath(entry.children[0].path);
                          } else {
                            toggleGroup(entry.label);
                          }
                        }}
                        aria-expanded={!collapsed && isOpen}
                        aria-controls={!collapsed && isOpen ? groupPanelId : undefined}
                        sx={{
                          borderRadius: 2,
                          justifyContent: collapsed ? "center" : "flex-start",
                          px: collapsed ? 1.5 : 2,
                          py: 1,
                          minHeight: 44,
                          transition: "all 0.15s ease",
                          ...(isGroupActive
                            ? {
                                bgcolor:
                                  resolvedMode === "dark"
                                    ? "rgba(13, 148, 136, 0.14)"
                                    : "rgba(13, 148, 136, 0.07)",
                                "& .MuiListItemIcon-root": { color: sidebarAccentText },
                                "& .MuiTypography-root": { fontWeight: 700, color: sidebarAccentText },
                              }
                            : {
                                "&:hover": {
                                  bgcolor:
                                    resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                                },
                              }),
                        }}
                      >
                        <ListItemIcon
                          className="portal-interactive-icon"
                          sx={{
                            minWidth: collapsed ? "auto" : 36,
                            color: isGroupActive ? sidebarAccentText : "text.secondary",
                            justifyContent: "center",
                          }}
                        >
                          {entry.icon}
                        </ListItemIcon>
                        {!collapsed && (
                          <>
                            <ListItemText
                              primary={
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontSize: "0.875rem",
                                    fontWeight: isGroupActive ? 700 : 600,
                                    color: isGroupActive ? sidebarAccentText : "text.primary",
                                  }}
                                >
                                  {navLabel(entry.label)}
                                </Typography>
                              }
                            />
                            {isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                          </>
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>

                  {!collapsed && (
                    <Collapse id={groupPanelId} role="group" aria-labelledby={groupButtonId} in={isOpen} timeout="auto" unmountOnExit>
                      <List disablePadding sx={{ px: 0.5, mb: 0.5 }}>
                        {entry.children.map((child) => {
                          const isActive = isSidebarPathActive(child.path);
                          return (
                            <ListItem key={child.path} disablePadding sx={{ mb: 0.25 }}>
                              <ListItemButton
                        className="portal-motion-target"
                                onClick={() => followNavPath(child.path)}
                                selected={isActive}
                                aria-current={isActive ? "page" : undefined}
                                sx={{
                                  borderRadius: 2,
                                  pl: 3.5,
                                  pr: 2,
                                  py: 0.75,
                                  minHeight: 40,
                                  transition: "all 0.15s ease",
                                  "&.Mui-selected": {
                                    bgcolor: sidebarSelectedBg,
                                    color: "#ffffff",
                                    boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                                    "&:hover": { bgcolor: sidebarSelectedHoverBg },
                                    "& .MuiListItemIcon-root": { color: "#ffffff" },
                                    "& .MuiTypography-root": { fontWeight: 600 },
                                  },
                                  "&:hover": {
                                    bgcolor:
                                      resolvedMode === "dark" ? "rgba(255,255,255,0.05)" : "#f1f5f9",
                                  },
                                }}
                              >
                                <ListItemIcon
                          className="portal-interactive-icon"
                                  sx={{
                                    minWidth: 30,
                                    color: isActive ? "#ffffff" : "text.secondary",
                                    justifyContent: "center",
                                  }}
                                >
                                  {child.icon}
                                </ListItemIcon>
                                <ListItemText
                                  primary={
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        fontSize: "0.82rem",
                                        fontWeight: isActive ? 600 : 500,
                                        color: isActive ? "#ffffff" : "text.primary",
                                      }}
                                    >
                                      {navLabel(child.label)}
                                    </Typography>
                                  }
                                />
                              </ListItemButton>
                            </ListItem>
                          );
                        })}
                      </List>
                    </Collapse>
                  )}
                </Box>
              );
            })}
          </>
        ) : (
        filteredNav.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== "/admin" && item.path !== "/faculty" && item.path !== "/superadmin" && location.pathname.startsWith(item.path));

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={collapsed ? (NAV_LABEL_KEYS[item.label] ? t(NAV_LABEL_KEYS[item.label]) : item.label) : ""} placement="right" arrow>
                <ListItemButton
                        className="portal-motion-target"
                  onClick={() => navigate(item.path)}
                  selected={isActive}
                  sx={{
                    borderRadius: 2,
                    justifyContent: collapsed ? "center" : "flex-start",
                    px: collapsed ? 1.5 : 2,
                    py: 1,
                    minHeight: 44,
                    transition: 'all 0.15s ease',
                    "&.Mui-selected": {
                      bgcolor: sidebarSelectedBg,
                      color: "#ffffff",
                      boxShadow: "0 2px 8px rgba(13, 148, 136, 0.25)",
                      "&:hover": { bgcolor: sidebarSelectedHoverBg },
                      "& .MuiListItemIcon-root": { color: "#ffffff" },
                      "& .MuiTypography-root": { fontWeight: 600 },
                    },
                    "&:hover": {
                      bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f1f5f9',
                    },
                  }}
                >
                  <ListItemIcon
                          className="portal-interactive-icon"
                    sx={{
                      minWidth: collapsed ? "auto" : 36,
                      color: isActive ? "#ffffff" : "text.secondary",
                      justifyContent: "center",
                    }}
                  >
                    {item.badge ? (
                      <Badge badgeContent={item.badge} color="error">
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '0.875rem',
                            fontWeight: isActive ? 600 : 500,
                            color: isActive ? "#ffffff" : "text.primary",
                          }}
                        >
                          {NAV_LABEL_KEYS[item.label] ? t(NAV_LABEL_KEYS[item.label]) : item.label}
                        </Typography>
                      }
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })
        )}
      </List>

      <Divider sx={{ borderColor: "divider" }} />

      {/* Footer / Controls */}
      <Box sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
        {showInstallApp && (
          <ListItemButton
                        className="portal-motion-target"
            onClick={requestPwaInstall}
            sx={{
              borderRadius: 2,
              justifyContent: collapsed ? "center" : "flex-start",
              px: collapsed ? 1.5 : 2,
              py: 0.8,
              color: sidebarAccentText,
              "&:hover": { bgcolor: resolvedMode === 'dark' ? 'rgba(20,184,166,0.1)' : '#f0fdfa' },
            }}
          >
            <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: sidebarAccentText, justifyContent: "center" }}>
              <InstallMobile fontSize="small" />
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={<Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>Install app</Typography>}
              />
            )}
          </ListItemButton>
        )}

        <ListItemButton
                        className="portal-motion-target"
          onClick={toggleMode}
          sx={{
            borderRadius: 2,
            justifyContent: collapsed ? "center" : "flex-start",
            px: collapsed ? 1.5 : 2,
            py: 0.8,
            color: "text.secondary",
            "&:hover": { bgcolor: resolvedMode === 'dark' ? 'rgba(255,255,255,0.05)' : '#f1f5f9' },
          }}
        >
          <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: "text.secondary", justifyContent: "center" }}>
            {resolvedMode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  {resolvedMode === "dark" ? t("common.lightMode") : t("common.darkMode")}
                </Typography>
              }
            />
          )}
        </ListItemButton>

        <ListItemButton
                        className="portal-motion-target"
          onClick={handleLogout}
          sx={{
            borderRadius: 2,
            justifyContent: collapsed ? "center" : "flex-start",
            px: collapsed ? 1.5 : 2,
            py: 0.8,
            color: sidebarDangerText,
            "&:hover": { bgcolor: "error.light", opacity: 0.15 },
          }}
        >
          <ListItemIcon sx={{ minWidth: collapsed ? "auto" : 36, color: sidebarDangerText, justifyContent: "center" }}>
            <ExitToApp fontSize="small" />
          </ListItemIcon>
          {!collapsed && (
            <ListItemText
              primary={
                <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  {t("common.signOut")}
                </Typography>
              }
            />
          )}
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", width: "100%", minWidth: 0, minHeight: "100vh", bgcolor: "background.default" }}>
      {/* ─── Top App Bar ─── */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
          boxShadow: "0 1px 3px 0 rgba(0,0,0,0.04)",
          // Respect the notch in the installed PWA; the main area offsets by
          // the same amount so the 64px toolbar still meets the content.
          pt: { xs: "env(safe-area-inset-top)", md: 0 },
          transition: (theme) => theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar sx={{ minHeight: 64, px: { xs: 1.5, sm: 3 } }}>
          {/* Title — the current page on phones (student top bar parity),
              the college name on desktop. minWidth+truncate keeps long
              names from wrapping the toolbar out of alignment. */}
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                flexDirection: "column",
                minWidth: 0,
              }}
            >
              <span className="truncate text-[15px] font-bold leading-tight text-slate-900 dark:text-slate-100">
                {pageTitle}
              </span>
              <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                {t("role.portal", { role: currentRoleInfo.label })}
              </span>
            </Box>
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                flexDirection: "column",
                minWidth: 0,
              }}
            >
              <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t("role.portal", { role: currentRoleInfo.label })}
              </span>
              <div className="flex items-center gap-2 min-w-0">
                {collegeBranding?.logoUrl && (
                  <img src={collegeBranding.logoUrl} alt="" className="h-6 w-6 rounded object-contain shrink-0" />
                )}
                <span className="truncate text-base lg:text-lg font-bold text-slate-800 dark:text-slate-100">
                  {collegeName || t("brand.academicManagement")}
                </span>
              </div>
            </Box>
          </Box>

          {/* Right Header Utilities */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
            <LanguageSwitcher compact showLabel={false} className="hidden sm:inline-flex" />
            {/* Theme toggle: phone/tablet only. On desktop (md+) the permanent
                sidebar footer already has Dark Mode, so showing it here too was
                a duplicate. */}
            <Tooltip title={resolvedMode === "dark" ? t("common.lightMode") : t("common.darkMode")}>
              <IconButton onClick={toggleMode} color="inherit" size="small" sx={{ p: 1, display: { xs: "inline-flex", md: "none" } }}>
                {resolvedMode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
              </IconButton>
            </Tooltip>

            {/* No sign-out up here: a destructive action in the persistent
                header was one thumb-tap away on every screen. On phones it
                lives at the bottom of the "More" sheet; everywhere else it is
                in the avatar menu (and the desktop sidebar footer). */}

            {/* Portal Switch Links */}
            <Link
              to="/student/dashboard"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border border-teal-200/60 dark:border-teal-800 transition-colors"
            >
              <School fontSize="inherit" />
              {t("nav.studentView")}
            </Link>

            {/* User Profile avatar menu */}
            <IconButton
              onClick={(e) => setUserMenuAnchor(e.currentTarget)}
              size="small"
              sx={{ ml: 0.5 }}
            >
              <Avatar
                src={user?.avatar || undefined}
                sx={{
                  width: 34,
                  height: 34,
                  bgcolor: "primary.main",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0) || user?.displayName?.charAt(0) || 'U'}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={userMenuAnchor}
              open={Boolean(userMenuAnchor)}
              onClose={() => setUserMenuAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.5,
                    minWidth: 220,
                    borderRadius: 3,
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderColor: 'divider',
                  },
                },
              }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {user?.name || user?.displayName || "User"}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary", display: "block" }}>
                  {user?.email || "Academic User"}
                </Typography>
                <div className="mt-2">
                  <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md ${currentRoleInfo.bg}`}>
                    {currentRoleInfo.label}
                  </span>
                </div>
              </Box>
              <Divider />
              {showInstallApp && (
                <MenuItem onClick={() => {
                  setUserMenuAnchor(null);
                  requestPwaInstall();
                }}>
                  <ListItemIcon><InstallMobile fontSize="small" /></ListItemIcon>
                  <ListItemText primary="Install app" secondary="Add Vriddhi to this device" />
                </MenuItem>
              )}
              <MenuItem onClick={() => {
                setUserMenuAnchor(null);
                if (effectiveRole === 'faculty' || effectiveRole === 'mentor') navigate('/faculty/settings');
                else if (effectiveRole === 'hod') navigate('/admin/settings');
                else navigate('/admin/settings');
              }}>
                <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
                <ListItemText primary="Settings" />
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                <ListItemIcon sx={{ color: "error.main" }}><ExitToApp fontSize="small" /></ListItemIcon>
                <ListItemText primary={t("common.signOut")} />
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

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
          {drawerContent}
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

      {/* ─── Phone Bottom Tab Bar (student-portal parity) ─── */}
      <nav
        aria-label="Primary"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0f1729]/95 backdrop-blur-md safe-area-bottom min-[900px]:hidden"
      >
        <ul className="flex items-stretch justify-around px-1 pt-1">
          {mobileTabs.map((tab) => {
            const isActive = isMobileTabActive(tab);
            const label = navLabel(tab.label);
            return (
              <li key={tab.path} className="flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => followNavPath(tab.path)}
                  aria-current={isActive ? "page" : undefined}
                  aria-label={label}
                  className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-t-xl px-1 py-1.5 transition-colors ${
                    isActive
                      ? "text-teal-700 dark:text-teal-300"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <span
                    className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${
                      isActive ? "bg-teal-600 dark:bg-teal-400" : "bg-transparent"
                    }`}
                  />
                  <span className="relative">{tab.icon}</span>
                  <span
                    className={`w-full truncate px-0.5 text-center text-[10px] leading-none ${
                      isActive ? "font-bold" : "font-medium"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen}
              aria-label="More"
              className={`relative flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-t-xl px-1 py-1.5 transition-colors ${
                moreOpen
                  ? "text-teal-700 dark:text-teal-300"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span
                className={`absolute top-0 h-0.5 w-8 rounded-full transition-all ${
                  moreOpen ? "bg-teal-600 dark:bg-teal-400" : "bg-transparent"
                }`}
              />
              <Apps fontSize="small" />
              <span className="text-[10px] font-medium leading-none">More</span>
            </button>
          </li>
        </ul>
      </nav>

      {/* ─── Phone "More" Sheet — the rest of the nav + controls + sign out ─── */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-[60] min-[900px]:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto overscroll-contain rounded-t-3xl border-t border-slate-200 bg-white pb-[calc(16px+env(safe-area-inset-bottom))] shadow-2xl dark:border-slate-800 dark:bg-[#131b2e] animate-[sheetUp_.22s_cubic-bezier(.22,1,.36,1)]">
            {/* Sheet header: who is signed in */}
            <div className="sticky top-0 z-10 bg-white/95 px-4 pb-3 pt-2.5 backdrop-blur dark:bg-[#131b2e]/95">
              <div className="mx-auto h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {user?.name || user?.displayName || "User"}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {[currentRoleInfo.label, collegeName].filter(Boolean).join(" • ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  aria-label="Close"
                  className="-mr-1 rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>
            </div>

            {/* Tile grid: every destination not already on the bottom bar */}
            <div className="space-y-5 px-4 pb-2">
              {mobileNavSections.map((section) => (
                <section key={section.label}>
                  <h2 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {section.label}
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    {section.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMoreOpen(false)}
                        className="relative flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-2 py-3 text-center transition-colors active:bg-teal-50 active:border-teal-300 dark:border-slate-800 dark:bg-slate-900/60 dark:active:bg-teal-950/40"
                      >
                        <span className="text-teal-700 dark:text-teal-300">{item.icon}</span>
                        <span className="text-[11px] font-semibold leading-tight text-slate-700 dark:text-slate-200">
                          {navLabel(item.label)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Controls: language, theme, install, sign out */}
            <div className="mt-2 space-y-2 px-4">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <LanguageSwitcher compact showLabel={false} className="w-full" />
                </div>
                <button
                  type="button"
                  onClick={toggleMode}
                  aria-label={resolvedMode === "dark" ? "Light mode" : "Dark mode"}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors active:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {resolvedMode === "dark" ? (
                    <LightMode fontSize="small" />
                  ) : (
                    <DarkMode fontSize="small" />
                  )}
                </button>
              </div>
              {showInstallApp && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    requestPwaInstall();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-bold text-teal-800 transition-colors active:bg-teal-100 dark:border-teal-800/60 dark:bg-teal-950/40 dark:text-teal-200"
                >
                  <InstallMobile fontSize="small" /> Install Vriddhi on this phone
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition-colors active:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <ExitToApp fontSize="small" /> {t("common.signOut")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Global Multi-Role AI Assistant ─── */}
      <FloatingAIChatWidget />
    </Box>
  );
};

export default Layout;
