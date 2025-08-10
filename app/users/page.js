"use client";

import { useSession } from "next-auth/react";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import SearchableDropdown from "@/components/SearchableDropdown";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  KeyIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

export default function UsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    const canManageUsers = session.user.permissions?.some(
      (p) => p.resource === "user_management"
    );
    if (!isAdmin && !canManageUsers) return router.push("/dashboard");
  }, [session, status, router]);

  const [items, setItems] = React.useState([]);
  const [roles, setRoles] = React.useState([]);
  const [organizations, setOrganizations] = React.useState([]);
  const [levels, setLevels] = React.useState([]);
  const [filteredRoles, setFilteredRoles] = React.useState([]);
  const [filteredOrganizations, setFilteredOrganizations] = React.useState([]);
  const [assignFilteredRoles, setAssignFilteredRoles] = React.useState([]);

  // Search states for dropdowns
  const [levelSearch, setLevelSearch] = React.useState("");
  const [orgSearch, setOrgSearch] = React.useState("");
  const [roleSearch, setRoleSearch] = React.useState("");
  const [assignOrgSearch, setAssignOrgSearch] = React.useState("");
  const [assignRoleSearch, setAssignRoleSearch] = React.useState("");

  // Dropdown visibility states
  const [showLevelDropdown, setShowLevelDropdown] = React.useState(false);
  const [showOrgDropdown, setShowOrgDropdown] = React.useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);
  const [showAssignOrgDropdown, setShowAssignOrgDropdown] =
    React.useState(false);
  const [showAssignRoleDropdown, setShowAssignRoleDropdown] =
    React.useState(false);
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [showPasswordModal, setShowPasswordModal] = React.useState(false);
  const [showRolesModal, setShowRolesModal] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState(null);
  const [form, setForm] = React.useState({
    username: "",
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    password: "",
    initialLevelId: "",
    initialRoleId: "",
    initialOrganizationId: "",
  });
  const [editForm, setEditForm] = React.useState({
    email: "",
    phone: "",
    firstName: "",
    lastName: "",
    isActive: true,
  });
  const [passwordForm, setPasswordForm] = React.useState({ password: "" });
  const [assign, setAssign] = React.useState({
    userId: "",
    roleId: "",
    organizationId: "",
  });
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    loadUsers();
  }, [status, session, q, statusFilter, roleFilter, page, pageSize]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        pageSize: String(pageSize),
        ...(statusFilter && { status: statusFilter }),
        ...(roleFilter && { roleId: roleFilter }),
      });
      const res = await fetch(`/api/users?${params.toString()}`).then((r) =>
        r.json()
      );
      setItems(res.users || []);
      setRoles(res.roles || []);
      setOrganizations(res.organizations || []);
      setLevels(res.levels || []);
      setTotal(res.total || 0);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then((r) => r.json());
      if (out.user) {
        setShowCreateModal(false);
        setForm({
          username: "",
          email: "",
          phone: "",
          firstName: "",
          lastName: "",
          password: "",
          initialLevelId: "",
          initialRoleId: "",
          initialOrganizationId: "",
        });
        loadUsers();
      }
    } catch (error) {
      console.error("Error creating user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch(`/api/users/${selectedUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      }).then((r) => r.json());
      if (out.user) {
        setShowEditModal(false);
        setSelectedUser(null);
        loadUsers();
      }
    } catch (error) {
      console.error("Error updating user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch(`/api/users/${selectedUser.id}/password`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      }).then((r) => r.json());
      if (out.success) {
        setShowPasswordModal(false);
        setPasswordForm({ password: "" });
        setSelectedUser(null);
      }
    } catch (error) {
      console.error("Error changing password:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm("آیا از حذف این کاربر اطمینان دارید؟")) return;
    setLoading(true);
    try {
      const out = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
      }).then((r) => r.json());
      if (out.success) {
        loadUsers();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch("/api/user-roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(assign),
      }).then((r) => r.json());
      if (out.userRole) {
        setAssign({ userId: selectedUser.id, roleId: "", organizationId: "" });
        loadUsers();
        alert("نقش با موفقیت به کاربر تخصیص داده شد.");
      } else {
        alert(out.error || "خطا در تخصیص نقش!");
      }
    } catch (error) {
      console.error("Error assigning role:", error);
      alert("خطا در تخصیص نقش!");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRole = async (userRoleId) => {
    if (!confirm("آیا از حذف این نقش اطمینان دارید؟")) return;

    setLoading(true);
    try {
      const out = await fetch(`/api/user-roles?id=${userRoleId}`, {
        method: "DELETE",
      }).then((r) => r.json());
      if (out.success) {
        loadUsers();
        alert("نقش با موفقیت حذف شد.");
      } else {
        alert("خطا در حذف نقش!");
      }
    } catch (error) {
      console.error("Error removing role:", error);
      alert("خطا در حذف نقش!");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setEditForm({
      email: user.email || "",
      phone: user.phone || "",
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      isActive: user.isActive,
    });
    setShowEditModal(true);
  };

  const openPasswordModal = (user) => {
    setSelectedUser(user);
    setPasswordForm({ password: "" });
    setShowPasswordModal(true);
  };

  const openRolesModal = (user) => {
    setSelectedUser(user);
    setAssign({ userId: user.id, roleId: "", organizationId: "" });
    setAssignFilteredRoles([]);
    setAssignOrgSearch("");
    setAssignRoleSearch("");
    setShowRolesModal(true);
  };

  const getUserRoles = (user) => {
    return (user.userRoles || []).map((ur) => ({
      ...ur,
      roleName: ur.role?.name || "نامشخص",
      orgName: ur.organization?.organization?.name || "سیستم",
    }));
  };

  // Filter organizations and roles based on selected level for create form
  const filterByLevel = (levelId) => {
    if (!levelId) {
      setFilteredOrganizations([]);
      setFilteredRoles([]);
      return;
    }

    // Filter organizations that match the selected level
    const filteredOrgs = organizations.filter((org) => org.levelId === levelId);
    setFilteredOrganizations(filteredOrgs);

    // Filter roles that match the selected level
    const filteredRolesList = roles.filter((role) => role.levelId === levelId);
    setFilteredRoles(filteredRolesList);
  };

  // Get filtered levels based on search
  const getFilteredLevels = () => {
    if (!levelSearch) return levels;
    return levels.filter((level) =>
      level.name.toLowerCase().includes(levelSearch.toLowerCase())
    );
  };

  // Get filtered organizations based on search
  const getFilteredOrganizations = () => {
    if (!orgSearch) return filteredOrganizations;
    return filteredOrganizations.filter((org) =>
      org.name.toLowerCase().includes(orgSearch.toLowerCase())
    );
  };

  // Get filtered roles based on search
  const getFilteredRoles = () => {
    if (!roleSearch) return filteredRoles;
    return filteredRoles.filter((role) =>
      role.name.toLowerCase().includes(roleSearch.toLowerCase())
    );
  };

  // Get filtered organizations for assign modal
  const getAssignFilteredOrganizations = () => {
    if (!assignOrgSearch) return organizations;
    return organizations.filter(
      (org) =>
        org.name.toLowerCase().includes(assignOrgSearch.toLowerCase()) ||
        (org.level?.name || "")
          .toLowerCase()
          .includes(assignOrgSearch.toLowerCase())
    );
  };

  // Get filtered roles for assign modal
  const getAssignFilteredRoles = () => {
    if (!assignRoleSearch) return assignFilteredRoles;
    return assignFilteredRoles.filter((role) =>
      role.name.toLowerCase().includes(assignRoleSearch.toLowerCase())
    );
  };

  // Filter roles based on selected organization level for assign form
  const filterAssignRolesByOrganization = (orgId) => {
    if (!orgId) {
      setAssignFilteredRoles([]);
      return;
    }

    const selectedOrg = organizations.find((org) => org.id === orgId);
    if (!selectedOrg || !selectedOrg.level) {
      setAssignFilteredRoles([]);
      return;
    }

    // Filter roles that match the organization's level
    const filtered = roles.filter(
      (role) => role.levelId === selectedOrg.levelId
    );
    setAssignFilteredRoles(filtered);
  };

  if (status === "loading" || !session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <SectionHeader
          title="مدیریت کاربران"
          subtitle="مدیریت کاربران سیستم و نقش‌های آن‌ها"
          icon={UserGroupIcon}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="stat-card-value text-blue-600">{total}</div>
            <div className="stat-card-label">کل کاربران</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-green-600">
              {items.filter((u) => u.isActive).length}
            </div>
            <div className="stat-card-label">کاربران فعال</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-red-600">
              {items.filter((u) => !u.isActive).length}
            </div>
            <div className="stat-card-label">کاربران غیرفعال</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-purple-600">
              {roles.length}
            </div>
            <div className="stat-card-label">نقش‌های موجود</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="data-card">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="جستجو در کاربران..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="search-input pr-10"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="filter-select pr-10"
                >
                  <option value="">همه وضعیت‌ها</option>
                  <option value="active">فعال</option>
                  <option value="inactive">غیرفعال</option>
                </select>
              </div>

              {/* Role Filter */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">همه نقش‌ها</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Add Button */}
            <button
              onClick={() => {
                setForm({
                  username: "",
                  email: "",
                  phone: "",
                  firstName: "",
                  lastName: "",
                  password: "",
                  initialLevelId: "",
                  initialRoleId: "",
                  initialOrganizationId: "",
                });
                setFilteredRoles([]);
                setFilteredOrganizations([]);
                // Reset search terms
                setLevelSearch("");
                setOrgSearch("");
                setRoleSearch("");
                setShowCreateModal(true);
              }}
              className="btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <PlusIcon className="h-5 w-5" />
              <span>👤 کاربر جدید</span>
            </button>
          </div>
        </div>

        {/* Users Table */}
        <div className="data-card">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="mr-3 text-gray-600">در حال بارگذاری...</span>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>کاربر</th>
                      <th>اطلاعات تماس</th>
                      <th>وضعیت</th>
                      <th>نقش‌ها</th>
                      <th>عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <UserIcon className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">
                                {user.firstName} {user.lastName}
                              </div>
                              <div className="text-sm text-gray-500">
                                @{user.username}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="space-y-1">
                            {user.email && (
                              <div className="flex items-center gap-2 text-sm">
                                <EnvelopeIcon className="h-4 w-4 text-gray-400" />
                                {user.email}
                              </div>
                            )}
                            {user.phone && (
                              <div className="flex items-center gap-2 text-sm">
                                <PhoneIcon className="h-4 w-4 text-gray-400" />
                                {user.phone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          {user.isActive ? (
                            <span className="status-active">
                              <CheckCircleIcon className="h-4 w-4 ml-1" />
                              فعال
                            </span>
                          ) : (
                            <span className="status-inactive">
                              <XCircleIcon className="h-4 w-4 ml-1" />
                              غیرفعال
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="flex flex-wrap gap-1">
                            {getUserRoles(user).map((userRole) => (
                              <span
                                key={userRole.id}
                                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                              >
                                {userRole.roleName}
                                {userRole.orgName !== "سیستم" && (
                                  <span className="text-blue-600 mr-1">
                                    ({userRole.orgName})
                                  </span>
                                )}
                              </span>
                            ))}
                            {getUserRoles(user).length === 0 && (
                              <span className="text-gray-500 text-sm">
                                بدون نقش
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          {session?.user?.id !== user.id && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEditModal(user)}
                                className="action-btn-edit"
                                title="ویرایش"
                              >
                                <PencilIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openPasswordModal(user)}
                                className="action-btn-settings"
                                title="تغییر رمز عبور"
                              >
                                <KeyIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => openRolesModal(user)}
                                className="action-btn-view"
                                title="مدیریت نقش‌ها"
                              >
                                <UserGroupIcon className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(user.id)}
                                className="action-btn-delete"
                                title="حذف"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="mt-6">
                <Pagination
                  currentPage={page}
                  totalPages={Math.ceil(total / pageSize)}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="👤 ایجاد کاربر جدید"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-800 mb-2">
                👤 نام کاربری *
              </label>
              <input
                type="text"
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="input"
                placeholder="نام کاربری را وارد کنید"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🔐 رمز عبور *
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input"
                placeholder="رمز عبور قوی وارد کنید"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📝 نام *
              </label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) =>
                  setForm({ ...form, firstName: e.target.value })
                }
                className="input"
                placeholder="نام کاربر"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                👨‍👩‍👧‍👦 نام خانوادگی *
              </label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="input"
                placeholder="نام خانوادگی کاربر"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📧 ایمیل
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input"
                placeholder="example@domain.com"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📱 شماره تلفن
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
                placeholder="09123456789"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-800 mb-2">
                📊 سطح سازمانی *
              </label>
              <SearchableDropdown
                options={getFilteredLevels()}
                value={form.initialLevelId}
                onChange={(levelId) => {
                  setForm({
                    ...form,
                    initialLevelId: levelId,
                    initialOrganizationId: "", // Reset organization when level changes
                    initialRoleId: "", // Reset role when level changes
                  });
                  filterByLevel(levelId);
                  setOrgSearch("");
                  setRoleSearch("");
                }}
                onSearch={setLevelSearch}
                searchTerm={levelSearch}
                placeholder="ابتدا سطح سازمانی را انتخاب کنید"
                searchPlaceholder="جستجوی سطح..."
                required={true}
                renderOption={(level) => (
                  <div>
                    <div className="font-medium">{level.name}</div>
                    <div className="text-xs text-gray-500">
                      سطح {level.hierarchy}
                    </div>
                  </div>
                )}
                renderValue={(level) =>
                  `${level.name} (سطح ${level.hierarchy})`
                }
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🏢 سازمان اولیه *
              </label>
              <SearchableDropdown
                options={getFilteredOrganizations()}
                value={form.initialOrganizationId}
                onChange={(orgId) => {
                  setForm({
                    ...form,
                    initialOrganizationId: orgId,
                  });
                }}
                onSearch={setOrgSearch}
                searchTerm={orgSearch}
                placeholder={
                  !form.initialLevelId
                    ? "ابتدا سطح سازمانی را انتخاب کنید"
                    : "انتخاب سازمان"
                }
                searchPlaceholder="جستجوی سازمان..."
                disabled={!form.initialLevelId}
                required={true}
                renderOption={(org) => (
                  <div>
                    <div className="font-medium">{org.name}</div>
                    {org.code && (
                      <div className="text-xs text-gray-500">
                        کد: {org.code}
                      </div>
                    )}
                  </div>
                )}
                renderValue={(org) => org.name}
              />
              {form.initialLevelId && filteredOrganizations.length === 0 && (
                <p className="text-sm text-orange-600 mt-1">
                  ⚠️ هیچ سازمانی برای این سطح تعریف نشده است
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🛡️ نقش اولیه *
              </label>
              <SearchableDropdown
                options={getFilteredRoles()}
                value={form.initialRoleId}
                onChange={(roleId) => {
                  setForm({ ...form, initialRoleId: roleId });
                }}
                onSearch={setRoleSearch}
                searchTerm={roleSearch}
                placeholder={
                  !form.initialLevelId
                    ? "ابتدا سطح سازمانی را انتخاب کنید"
                    : "انتخاب نقش کاربر"
                }
                searchPlaceholder="جستجوی نقش..."
                disabled={!form.initialLevelId}
                required={true}
                renderOption={(role) => (
                  <div>
                    <div className="font-medium">{role.name}</div>
                    {role.description && (
                      <div className="text-xs text-gray-500">
                        {role.description}
                      </div>
                    )}
                  </div>
                )}
                renderValue={(role) => role.name}
              />
              {form.initialLevelId && filteredRoles.length === 0 && (
                <p className="text-sm text-orange-600 mt-1">
                  ⚠️ هیچ نقشی برای این سطح تعریف نشده است
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              disabled={loading}
            >
              {loading ? "⏳ در حال ایجاد..." : "✅ ایجاد کاربر"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="✏️ ویرایش کاربر"
        size="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام *
              </label>
              <input
                type="text"
                required
                value={editForm.firstName}
                onChange={(e) =>
                  setEditForm({ ...editForm, firstName: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام خانوادگی *
              </label>
              <input
                type="text"
                required
                value={editForm.lastName}
                onChange={(e) =>
                  setEditForm({ ...editForm, lastName: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ایمیل
              </label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) =>
                  setEditForm({ ...editForm, email: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                شماره تلفن
              </label>
              <input
                type="tel"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({ ...editForm, phone: e.target.value })
                }
                className="input"
              />
            </div>
            <div className="md:col-span-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isActive: e.target.checked })
                  }
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="mr-2 text-sm text-gray-700">
                  کاربر فعال باشد
                </span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              disabled={loading}
            >
              {loading ? "⏳ در حال بروزرسانی..." : "💾 بروزرسانی"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="🔐 تغییر رمز عبور"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              رمز عبور جدید
            </label>
            <input
              type="password"
              required
              value={passwordForm.password}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, password: e.target.value })
              }
              className="input"
              placeholder="رمز عبور جدید"
            />
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              disabled={loading}
            >
              {loading ? "⏳ در حال تغییر..." : "🔐 تغییر رمز عبور"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Role Modal */}
      <Modal
        isOpen={showRolesModal}
        onClose={() => setShowRolesModal(false)}
        title="👥 مدیریت نقش‌های کاربر"
        size="lg"
      >
        <div className="space-y-6">
          {/* Current Roles */}
          {selectedUser && (
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <UserGroupIcon className="h-5 w-5 text-blue-600" />
                نقش‌های فعلی کاربر
              </h3>
              {getUserRoles(selectedUser).length > 0 ? (
                <div className="space-y-2">
                  {getUserRoles(selectedUser).map((userRole) => (
                    <div
                      key={userRole.id}
                      className="flex items-center justify-between bg-white rounded-lg p-3 border border-blue-200"
                    >
                      <div>
                        <span className="font-semibold text-gray-900">
                          {userRole.roleName}
                        </span>
                        <span className="text-sm text-gray-600 mx-2">در</span>
                        <span className="text-sm text-blue-600">
                          {userRole.orgName}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveRole(userRole.id)}
                        className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-100 transition-colors"
                        title="حذف نقش"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <UserGroupIcon className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">هیچ نقشی تخصیص داده نشده است</p>
                </div>
              )}
            </div>
          )}

          {/* Add New Role */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <PlusIcon className="h-5 w-5 text-green-600" />
              تخصیص نقش جدید
            </h3>
            <form onSubmit={handleAssignRole} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    🏢 سازمان *
                  </label>
                  <SearchableDropdown
                    options={getAssignFilteredOrganizations()}
                    value={assign.organizationId}
                    onChange={(orgId) => {
                      setAssign({
                        ...assign,
                        organizationId: orgId,
                        roleId: "", // Reset role when organization changes
                      });
                      filterAssignRolesByOrganization(orgId);
                      setAssignRoleSearch("");
                    }}
                    onSearch={setAssignOrgSearch}
                    searchTerm={assignOrgSearch}
                    placeholder="ابتدا سازمان را انتخاب کنید"
                    searchPlaceholder="جستجوی سازمان..."
                    required={true}
                    renderOption={(org) => (
                      <div>
                        <div className="font-medium">{org.name}</div>
                        <div className="text-xs text-gray-500">
                          {org.level?.name || "نامشخص"}{" "}
                          {org.code && `• کد: ${org.code}`}
                        </div>
                      </div>
                    )}
                    renderValue={(org) =>
                      `${org.name} (${org.level?.name || "نامشخص"})`
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    🛡️ نقش *
                  </label>
                  <SearchableDropdown
                    options={getAssignFilteredRoles()}
                    value={assign.roleId}
                    onChange={(roleId) => {
                      setAssign({ ...assign, roleId });
                    }}
                    onSearch={setAssignRoleSearch}
                    searchTerm={assignRoleSearch}
                    placeholder={
                      !assign.organizationId
                        ? "ابتدا سازمان را انتخاب کنید"
                        : "انتخاب نقش"
                    }
                    searchPlaceholder="جستجوی نقش..."
                    disabled={!assign.organizationId}
                    required={true}
                    renderOption={(role) => (
                      <div>
                        <div className="font-medium">{role.name}</div>
                        <div className="text-xs text-gray-500">
                          {role.level?.name || "نامشخص"}{" "}
                          {role.description && `• ${role.description}`}
                        </div>
                      </div>
                    )}
                    renderValue={(role) =>
                      `${role.name} (${role.level?.name || "نامشخص"})`
                    }
                  />
                  {assign.organizationId &&
                    assignFilteredRoles.length === 0 && (
                      <p className="text-sm text-orange-600 mt-1">
                        ⚠️ هیچ نقشی برای سطح این سازمان تعریف نشده است
                      </p>
                    )}
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="submit"
                  className="btn-primary px-4 py-2 font-semibold shadow hover:shadow-md transform hover:scale-105 transition-all duration-200"
                  disabled={loading}
                >
                  {loading ? "⏳ در حال تخصیص..." : "➕ افزودن نقش"}
                </button>
              </div>
            </form>
          </div>

          {/* Modal Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowRolesModal(false)}
              className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
            >
              ✅ بستن
            </button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
