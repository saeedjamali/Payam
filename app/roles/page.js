"use client";

import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  KeyIcon,
  ShieldCheckIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserGroupIcon,
  CogIcon,
} from "@heroicons/react/24/outline";

export default function RolesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    if (!isAdmin) return router.push("/dashboard");
  }, [session, status, router]);

  const [items, setItems] = useState([]);
  const [resources, setResources] = useState([]);
  const [levels, setLevels] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    levelId: "",
    description: "",
    permissionIds: [],
  });
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    levelId: "",
    description: "",
    isActive: true,
  });
  const [permissionForm, setPermissionForm] = useState({
    selectedPermissions: [],
  });
  const [q, setQ] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    loadRoles();
  }, [status, session, q, levelFilter, statusFilter, page, pageSize]);

  const loadRoles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        pageSize: String(pageSize),
        ...(levelFilter && { levelId: levelFilter }),
        ...(statusFilter && { status: statusFilter }),
      });
      const res = await fetch(`/api/roles?${params.toString()}`).then((r) =>
        r.json()
      );
      setItems(res.roles || []);
      setResources(res.resources || []);
      setLevels(res.levels || []);
      setPermissions(res.permissions || []);
      setTotal(res.total || res.roles?.length || 0);
    } catch (error) {
      console.error("Error loading roles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then((r) => r.json());
      if (out.role) {
        setShowCreateModal(false);
        setForm({
          name: "",
          code: "",
          levelId: "",
          description: "",
          permissionIds: [],
        });
        loadRoles();
      }
    } catch (error) {
      console.error("Error creating role:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch(`/api/roles/${selectedRole.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      }).then((r) => r.json());
      if (out.role) {
        setShowEditModal(false);
        setSelectedRole(null);
        loadRoles();
      }
    } catch (error) {
      console.error("Error updating role:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (roleId, roleName) => {
    const confirmMessage = `⚠️ هشدار جدی!\n\nحذف نقش "${roleName}" عواقب جدی دارد:\n\n• تمام کاربران با این نقش دسترسی خود را از دست خواهند داد\n• تمام دسترسی‌های تعریف شده برای این نقش حذف خواهند شد\n• این عمل غیرقابل بازگشت است!\n\nآیا واقعاً می‌خواهید ادامه دهید؟`;

    if (!confirm(confirmMessage)) return;

    // تأیید دوباره
    const secondConfirm = `این آخرین فرصت شماست!\n\nبرای تأیید نهایی حذف نقش "${roleName}"، کلمه "حذف" را تایپ کنید:`;
    const userInput = prompt(secondConfirm);

    if (userInput !== "حذف") {
      alert("عملیات حذف لغو شد.");
      return;
    }

    setLoading(true);
    try {
      const out = await fetch(`/api/roles/${roleId}`, {
        method: "DELETE",
      }).then((r) => r.json());
      if (out.success) {
        loadRoles();
        alert("نقش با موفقیت حذف شد.");
      }
    } catch (error) {
      console.error("Error deleting role:", error);
      alert("خطا در حذف نقش!");
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const out = await fetch(`/api/roles/${selectedRole.id}/permissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          permissionTokens: permissionForm.selectedPermissions,
        }),
      }).then((r) => r.json());
      if (out.role) {
        setShowPermissionsModal(false);
        setSelectedRole(null);
        loadRoles();
        alert("دسترسی‌های نقش با موفقیت بروزرسانی شد.");
      } else {
        alert("خطا در بروزرسانی دسترسی‌ها!");
      }
    } catch (error) {
      console.error("Error updating permissions:", error);
      alert("خطا در بروزرسانی دسترسی‌ها!");
    } finally {
      setLoading(false);
    }
  };

  const openViewModal = (role) => {
    setSelectedRole(role);
    setShowViewModal(true);
  };

  const openEditModal = (role) => {
    setSelectedRole(role);
    setEditForm({
      name: role.name || "",
      code: role.code || "",
      levelId: role.levelId || "",
      description: role.description || "",
      isActive: role.isActive ?? true,
    });
    setShowEditModal(true);
  };

  const openPermissionsModal = (role) => {
    setSelectedRole(role);
    const rolePermissionIds = (role.rolePermissions || [])
      .map((rp) => rp.permission?.id)
      .filter(Boolean);
    setPermissionForm({
      selectedPermissions: rolePermissionIds,
    });
    setShowPermissionsModal(true);
  };

  const togglePermission = (permissionId) => {
    setPermissionForm((prev) => ({
      ...prev,
      selectedPermissions: prev.selectedPermissions.includes(permissionId)
        ? prev.selectedPermissions.filter((id) => id !== permissionId)
        : [...prev.selectedPermissions, permissionId],
    }));
  };

  const getRolePermissions = (role) => {
    return (role.rolePermissions || [])
      .map((rp) => rp.permission)
      .filter(Boolean);
  };

  const getLevelName = (levelId) => {
    const level = levels.find((l) => l.id === levelId);
    return level ? level.name : "نامشخص";
  };

  const groupPermissionsByResource = () => {
    const grouped = {};
    permissions.forEach((permission) => {
      const resourceName =
        permission.resource?.name || permission.resource || "نامشخص";
      if (!grouped[resourceName]) {
        grouped[resourceName] = [];
      }
      grouped[resourceName].push(permission);
    });
    return grouped;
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
          title="مدیریت نقش‌ها"
          subtitle="مدیریت نقش‌ها و دسترسی‌های سیستم"
          icon={ShieldCheckIcon}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="stat-card-value text-blue-600">{items.length}</div>
            <div className="stat-card-label">کل نقش‌ها</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-green-600">
              {items.filter((r) => r.isActive).length}
            </div>
            <div className="stat-card-label">نقش‌های فعال</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-red-600">
              {items.filter((r) => !r.isActive).length}
            </div>
            <div className="stat-card-label">نقش‌های غیرفعال</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-purple-600">
              {resources.length}
            </div>
            <div className="stat-card-label">منابع موجود</div>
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
                  placeholder="جستجو در نقش‌ها..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="search-input pr-10"
                />
              </div>

              {/* Level Filter */}
              <div className="relative">
                <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="filter-select pr-10"
                >
                  <option value="">همه سطوح</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">همه وضعیت‌ها</option>
                <option value="active">فعال</option>
                <option value="inactive">غیرفعال</option>
              </select>
            </div>

            {/* Add Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <PlusIcon className="h-5 w-5" />
              <span>✨ نقش جدید</span>
            </button>
          </div>
        </div>

        {/* Roles Table */}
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
                      <th>نقش</th>
                      <th>سطح</th>
                      <th>وضعیت</th>
                      <th>دسترسی‌ها</th>
                      <th>عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((role) => (
                      <tr key={role.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <ShieldCheckIcon className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">
                                {role.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {role.code}
                              </div>
                              {role.description && (
                                <div className="text-xs text-gray-400 mt-1">
                                  {role.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            {getLevelName(role.levelId)}
                          </span>
                        </td>
                        <td>
                          {role.isActive ? (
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
                            {getRolePermissions(role)
                              .slice(0, 3)
                              .map((permission) => (
                                <span
                                  key={permission.id}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                                >
                                  {permission.resource?.name ||
                                    permission.resource ||
                                    "نامشخص"}{" "}
                                  - {permission.action}
                                </span>
                              ))}
                            {getRolePermissions(role).length > 3 && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                +{getRolePermissions(role).length - 3} بیشتر
                              </span>
                            )}
                            {getRolePermissions(role).length === 0 && (
                              <span className="text-gray-500 text-sm">
                                بدون دسترسی
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openViewModal(role)}
                              className="action-btn-view hover:bg-blue-200 hover:scale-110 transition-all duration-200"
                              title="مشاهده جزئیات نقش"
                            >
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => openEditModal(role)}
                              className="action-btn-edit hover:bg-green-200 hover:scale-110 transition-all duration-200"
                              title="ویرایش نقش"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openPermissionsModal(role)}
                              className="action-btn-settings hover:bg-yellow-200 hover:scale-110 transition-all duration-200"
                              title="مدیریت دسترسی‌ها"
                            >
                              <KeyIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(role.id, role.name)}
                              className="action-btn-delete hover:bg-red-200 hover:scale-110 transition-all duration-200"
                              title="⚠️ حذف نقش (خطرناک!)"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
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

      {/* Create Role Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="🛡️ ایجاد نقش جدید"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🛡️ نام نقش *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input text-base font-medium"
                placeholder="نام نقش را وارد کنید"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🏷️ کد نقش *
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="input text-base font-medium"
                placeholder="کد یکتا (انگلیسی)"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📊 سطح دسترسی *
              </label>
              <select
                required
                value={form.levelId}
                onChange={(e) => setForm({ ...form, levelId: e.target.value })}
                className="input text-base font-medium"
              >
                <option value="">انتخاب سطح دسترسی</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📝 توضیحات
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="input text-base font-medium"
                rows={3}
                placeholder="توضیحات تکمیلی درباره نقش..."
              />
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
              {loading ? "⏳ در حال ایجاد..." : "✅ ایجاد نقش"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="✏️ ویرایش نقش"
        size="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام نقش *
              </label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                کد نقش *
              </label>
              <input
                type="text"
                required
                value={editForm.code}
                onChange={(e) =>
                  setEditForm({ ...editForm, code: e.target.value })
                }
                className="input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                سطح *
              </label>
              <select
                required
                value={editForm.levelId}
                onChange={(e) =>
                  setEditForm({ ...editForm, levelId: e.target.value })
                }
                className="input"
              >
                <option value="">انتخاب سطح</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                توضیحات
              </label>
              <textarea
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                className="input"
                rows={3}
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
                  نقش فعال باشد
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

      {/* Permissions Modal */}
      <Modal
        isOpen={showPermissionsModal}
        onClose={() => setShowPermissionsModal(false)}
        title={`🔑 مدیریت دسترسی‌های نقش: ${selectedRole?.name}`}
        size="xl"
      >
        <form onSubmit={handlePermissionUpdate} className="space-y-6">
          <div className="max-h-96 overflow-y-auto">
            {Object.entries(groupPermissionsByResource()).map(
              ([resource, resourcePermissions]) => (
                <div key={resource} className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <CogIcon className="h-5 w-5 text-gray-600" />
                    {resource}
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {resourcePermissions.map((permission) => (
                      <label
                        key={permission.id}
                        className="flex items-center p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={permissionForm.selectedPermissions.includes(
                            permission.id
                          )}
                          onChange={() => togglePermission(permission.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="mr-2 text-sm text-gray-700">
                          {permission.action}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowPermissionsModal(false)}
              className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="btn-primary px-6 py-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              disabled={loading}
            >
              {loading ? "⏳ در حال بروزرسانی..." : "🔄 بروزرسانی دسترسی‌ها"}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Role Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="👁️ مشاهده جزئیات نقش"
        size="xl"
      >
        {selectedRole && (
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <ShieldCheckIcon className="h-5 w-5 text-purple-600" />
                اطلاعات پایه
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">
                    نام نقش
                  </label>
                  <p className="text-base font-semibold text-gray-900">
                    {selectedRole.name}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">
                    کد نقش
                  </label>
                  <p className="text-base font-mono bg-gray-100 px-2 py-1 rounded">
                    {selectedRole.code}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">
                    سطح دسترسی
                  </label>
                  <p className="text-base font-semibold text-indigo-700">
                    {getLevelName(selectedRole.levelId)}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">
                    وضعیت
                  </label>
                  <div className="flex items-center gap-2">
                    {selectedRole.isActive ? (
                      <>
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        <span className="text-green-700 font-medium">فعال</span>
                      </>
                    ) : (
                      <>
                        <XCircleIcon className="h-5 w-5 text-red-500" />
                        <span className="text-red-700 font-medium">
                          غیرفعال
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {selectedRole.description && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600">
                      توضیحات
                    </label>
                    <p className="text-base text-gray-700 bg-gray-100 p-3 rounded">
                      {selectedRole.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Permissions */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <KeyIcon className="h-5 w-5 text-blue-600" />
                دسترسی‌ها ({getRolePermissions(selectedRole).length} مورد)
              </h3>
              {getRolePermissions(selectedRole).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(groupPermissionsByResource()).map(
                    ([resourceName, resourcePermissions]) => {
                      const rolePermissions = resourcePermissions.filter((p) =>
                        getRolePermissions(selectedRole).some(
                          (rp) => rp.id === p.id
                        )
                      );
                      if (rolePermissions.length === 0) return null;

                      return (
                        <div
                          key={resourceName}
                          className="bg-white rounded-lg p-3 border border-blue-200"
                        >
                          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                            <CogIcon className="h-4 w-4 text-gray-600" />
                            {resourceName}
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {rolePermissions.map((permission) => (
                              <span
                                key={permission.id}
                                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 border border-green-200"
                              >
                                {permission.action}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <KeyIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">هیچ دسترسی‌ای تعریف نشده است</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowViewModal(false)}
                className="btn-secondary px-6 py-2 font-semibold hover:bg-gray-300 transition-colors"
              >
                ❌ بستن
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  openEditModal(selectedRole);
                }}
                className="btn-primary px-6 py-2 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                ✏️ ویرایش نقش
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
