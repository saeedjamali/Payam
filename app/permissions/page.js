"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  XCircleIcon,
  KeyIcon,
  CogIcon,
  EyeIcon,
  DocumentTextIcon,
  PencilSquareIcon,
} from "@heroicons/react/24/outline";

export default function PermissionsPage() {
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState(null);
  const [form, setForm] = useState({
    resourceId: "",
    action: "read",
    name: "",
    description: "",
  });
  const [editForm, setEditForm] = useState({
    resourceId: "",
    action: "",
    name: "",
    description: "",
  });
  const [q, setQ] = useState("");
  const [resourceFilter, setResourceFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const actions = [
    { value: "read", label: "خواندن", icon: EyeIcon, color: "blue" },
    { value: "write", label: "نوشتن", icon: PencilSquareIcon, color: "green" },
    { value: "edit", label: "ویرایش", icon: PencilIcon, color: "yellow" },
    { value: "delete", label: "حذف", icon: TrashIcon, color: "red" },
  ];

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    loadPermissions();
  }, [status, session, q, resourceFilter, actionFilter, page, pageSize]);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        pageSize: String(pageSize),
        ...(resourceFilter && { resourceId: resourceFilter }),
        ...(actionFilter && { action: actionFilter }),
      });

      const response = await fetch(`/api/permissions?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const res = await response.json();

      setItems(res.permissions || []);
      setResources(res.resources || []);
      setTotal(res.total || res.permissions?.length || 0);
    } catch (error) {
      console.error("Error loading permissions:", error);
      alert("❌ خطا در بارگذاری دسترسی‌ها!\n\nلطفاً صفحه را تازه‌سازی کنید.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!form.resourceId || !form.action) {
      alert("❌ خطای اعتبارسنجی!\n\nلطفاً منبع و عملیات را انتخاب کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const out = await response.json();

      if (response.ok && out.permission) {
        alert("✅ دسترسی جدید با موفقیت ایجاد شد!");
        setShowCreateModal(false);
        setForm({
          resourceId: "",
          action: "read",
          name: "",
          description: "",
        });
        loadPermissions();
      } else {
        // Show detailed error message
        const errorMessage = out.error || "خطای نامشخص رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error creating permission:", error);
      alert(
        "❌ خطای شبکه!\n\nارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!editForm.resourceId || !editForm.action) {
      alert("❌ خطای اعتبارسنجی!\n\nلطفاً منبع و عملیات را انتخاب کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/permissions/${selectedPermission.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm),
        }
      );

      const out = await response.json();

      if (response.ok && out.permission) {
        alert("✅ دسترسی با موفقیت بروزرسانی شد!");
        setShowEditModal(false);
        setSelectedPermission(null);
        loadPermissions();
      } else {
        // Show detailed error message
        const errorMessage =
          out.error || "خطای نامشخص در بروزرسانی رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error updating permission:", error);
      alert(
        "❌ خطای شبکه!\n\nارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (permissionId) => {
    const permission = items.find((p) => p.id === permissionId);
    const resourceName = getResourceName(permission?.resourceId);
    const actionInfo = getActionInfo(permission?.action);

    const confirmMessage = `⚠️ هشدار جدی!\n\nآیا از حذف این دسترسی اطمینان دارید؟\n\n📋 جزئیات:\n• منبع: ${resourceName}\n• عملیات: ${
      actionInfo.label
    }\n• نام: ${
      permission?.name || "بدون نام"
    }\n\n🚨 این عمل غیرقابل بازگشت است!`;

    if (!confirm(confirmMessage)) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/permissions/${permissionId}`, {
        method: "DELETE",
      });

      const out = await response.json();

      if (response.ok && out.success) {
        alert("✅ دسترسی با موفقیت حذف شد!");
        loadPermissions();
      } else {
        // Show detailed error message
        const errorMessage = out.error || "خطای نامشخص در حذف رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error deleting permission:", error);
      alert(
        "❌ خطای شبکه!\n\nارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (permission) => {
    setSelectedPermission(permission);
    setEditForm({
      resourceId: permission.resourceId || "",
      action: permission.action || "",
      name: permission.name || "",
      description: permission.description || "",
    });
    setShowEditModal(true);
  };

  const getResourceName = (resourceId) => {
    const resource = resources.find((r) => r.id === resourceId);
    return resource ? resource.name : "نامشخص";
  };

  const getActionInfo = (action) => {
    return actions.find((a) => a.value === action) || actions[0];
  };

  const groupPermissionsByResource = () => {
    const grouped = {};
    items.forEach((permission) => {
      const resourceName = getResourceName(permission.resourceId);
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
          title="مدیریت دسترسی‌ها"
          subtitle="مدیریت دسترسی‌ها و مجوزهای سیستم"
          icon={LockClosedIcon}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="stat-card-value text-blue-600">{items.length}</div>
            <div className="stat-card-label">کل دسترسی‌ها</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-green-600">
              {items.filter((p) => p.action === "read").length}
            </div>
            <div className="stat-card-label">دسترسی خواندن</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-yellow-600">
              {items.filter((p) => p.action === "write").length}
            </div>
            <div className="stat-card-label">دسترسی نوشتن</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-red-600">
              {items.filter((p) => p.action === "delete").length}
            </div>
            <div className="stat-card-label">دسترسی حذف</div>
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
                  placeholder="جستجو در دسترسی‌ها..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="search-input pr-10"
                />
              </div>

              {/* Resource Filter */}
              <div className="relative">
                <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={resourceFilter}
                  onChange={(e) => setResourceFilter(e.target.value)}
                  className="filter-select pr-10"
                >
                  <option value="">همه منابع</option>
                  {resources.map((resource) => (
                    <option key={resource.id} value={resource.id}>
                      {resource.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Filter */}
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">همه عملیات</option>
                {actions.map((action) => (
                  <option key={action.value} value={action.value}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Add Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <div className="flex items-center justify-center w-5 h-5 bg-white/20 rounded-full">
                <PlusIcon className="h-3 w-3" />
              </div>
              ✨ دسترسی جدید
            </button>
          </div>
        </div>

        {/* Permissions by Resource */}
        <div className="space-y-6">
          {Object.entries(groupPermissionsByResource()).map(
            ([resourceName, resourcePermissions]) => (
              <div key={resourceName} className="data-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <CogIcon className="h-6 w-6 text-gray-600" />
                    {resourceName}
                  </h3>
                  <span className="text-sm text-gray-500">
                    {resourcePermissions.length} دسترسی
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {resourcePermissions.map((permission) => {
                    const actionInfo = getActionInfo(permission.action);
                    const ActionIcon = actionInfo.icon;
                    return (
                      <div
                        key={permission.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center bg-${actionInfo.color}-100`}
                            >
                              <ActionIcon
                                className={`h-4 w-4 text-${actionInfo.color}-600`}
                              />
                            </div>
                            <span className="font-medium text-gray-900">
                              {actionInfo.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(permission)}
                              className="group relative inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                              title="ویرایش"
                            >
                              <PencilIcon className="h-4 w-4" />
                              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                ویرایش
                              </span>
                            </button>
                            <button
                              onClick={() => handleDelete(permission.id)}
                              className="group relative inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                              title="حذف"
                            >
                              <TrashIcon className="h-4 w-4" />
                              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                حذف
                              </span>
                            </button>
                          </div>
                        </div>
                        {permission.name && (
                          <div className="text-sm text-gray-600 mb-1">
                            {permission.name}
                          </div>
                        )}
                        {permission.description && (
                          <div className="text-xs text-gray-500">
                            {permission.description}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}
        </div>

        {/* Classic Table View */}
        <div className="data-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            نمای جدولی
          </h3>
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
                      <th>منبع</th>
                      <th>عملیات</th>
                      <th>نام</th>
                      <th>توضیحات</th>
                      <th>عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((permission) => {
                      const actionInfo = getActionInfo(permission.action);
                      const ActionIcon = actionInfo.icon;
                      return (
                        <tr key={permission.id}>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                <CogIcon className="h-4 w-4 text-indigo-600" />
                              </div>
                              <span className="font-medium">
                                {getResourceName(permission.resourceId)}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${actionInfo.color}-100 text-${actionInfo.color}-800`}
                            >
                              <ActionIcon className="h-3 w-3 ml-1" />
                              {actionInfo.label}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-900">
                              {permission.name || "-"}
                            </span>
                          </td>
                          <td>
                            <span className="text-gray-600">
                              {permission.description || "-"}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEditModal(permission)}
                                className="group relative inline-flex items-center justify-center w-9 h-9 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                                title="ویرایش"
                              >
                                <PencilIcon className="h-4 w-4" />
                                <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                  ویرایش
                                </span>
                              </button>
                              <button
                                onClick={() => handleDelete(permission.id)}
                                className="group relative inline-flex items-center justify-center w-9 h-9 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                                title="حذف"
                              >
                                <TrashIcon className="h-4 w-4" />
                                <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                  ⚠️ حذف
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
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

      {/* Create Permission Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="دسترسی جدید"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                منبع *
              </label>
              <select
                required
                value={form.resourceId}
                onChange={(e) =>
                  setForm({ ...form, resourceId: e.target.value })
                }
                className="input"
              >
                <option value="">انتخاب منبع</option>
                {resources.map((resource) => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                عملیات *
              </label>
              <select
                required
                value={form.action}
                onChange={(e) => setForm({ ...form, action: e.target.value })}
                className="input"
              >
                {actions.map((action) => (
                  <option key={action.value} value={action.value}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="نام دسترسی"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                توضیحات
              </label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="input"
                rows={3}
                placeholder="توضیحات دسترسی"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-6 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-200 hover:shadow-md transform hover:scale-105"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg transition-all duration-200 hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  در حال ایجاد...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <PlusIcon className="h-4 w-4" />✨ ایجاد دسترسی
                </div>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Permission Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="ویرایش دسترسی"
        size="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                منبع *
              </label>
              <select
                required
                value={editForm.resourceId}
                onChange={(e) =>
                  setEditForm({ ...editForm, resourceId: e.target.value })
                }
                className="input"
              >
                <option value="">انتخاب منبع</option>
                {resources.map((resource) => (
                  <option key={resource.id} value={resource.id}>
                    {resource.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                عملیات *
              </label>
              <select
                required
                value={editForm.action}
                onChange={(e) =>
                  setEditForm({ ...editForm, action: e.target.value })
                }
                className="input"
              >
                {actions.map((action) => (
                  <option key={action.value} value={action.value}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام
              </label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                className="input"
              />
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
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="px-6 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all duration-200 hover:shadow-md transform hover:scale-105"
            >
              ❌ لغو
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-lg transition-all duration-200 hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  در حال بروزرسانی...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <PencilIcon className="h-4 w-4" />
                  💾 بروزرسانی
                </div>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
