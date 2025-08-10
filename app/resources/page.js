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
  ServerIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  XCircleIcon,
  CubeIcon,
  TagIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

export default function ResourcesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    if (!isAdmin) return router.push("/dashboard");
  }, [session, status, router]);

  const [items, setItems] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    module: "",
    description: "",
  });
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    module: "",
    description: "",
  });
  const [q, setQ] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [loading, setLoading] = useState(false);

  const modules = [
    "System",
    "User Management",
    "Ticketing",
    "Reports",
    "Cultural Programs",
    "Competitions",
    "Staff Management",
  ];

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    loadResources();
  }, [status, session, q, moduleFilter]);

  const loadResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        ...(moduleFilter && { module: moduleFilter }),
      });

      const response = await fetch(`/api/resources?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const res = await response.json();
      setItems(res.resources || []);
    } catch (error) {
      console.error("Error loading resources:", error);
      alert("❌ خطا در بارگذاری منابع!\n\nلطفاً صفحه را تازه‌سازی کنید.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    // Client-side validation
    if (!form.name || !form.code || !form.module) {
      alert("❌ خطای اعتبارسنجی!\n\nلطفاً تمام فیلدهای الزامی را پر کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const out = await response.json();

      if (response.ok && out.resource) {
        alert("✅ منبع جدید با موفقیت ایجاد شد!");
        setShowCreateModal(false);
        setForm({ name: "", code: "", module: "", description: "" });
        loadResources();
      } else {
        // Show detailed error message
        const errorMessage =
          out.error || "خطای نامشخص در ایجاد منبع رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error creating resource:", error);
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
    if (!editForm.name || !editForm.code || !editForm.module) {
      alert("❌ خطای اعتبارسنجی!\n\nلطفاً تمام فیلدهای الزامی را پر کنید.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/resources/${selectedResource.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const out = await response.json();

      if (response.ok && out.resource) {
        alert("✅ منبع با موفقیت بروزرسانی شد!");
        setShowEditModal(false);
        setSelectedResource(null);
        loadResources();
      } else {
        // Show detailed error message
        const errorMessage =
          out.error || "خطای نامشخص در بروزرسانی منبع رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error updating resource:", error);
      alert(
        "❌ خطای شبکه!\n\nارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (resourceId) => {
    const resource = items.find((r) => r.id === resourceId);

    const confirmMessage = `⚠️ هشدار جدی!\n\nآیا از حذف این منبع اطمینان دارید؟\n\n📋 جزئیات:\n• نام: ${
      resource?.name || "نامشخص"
    }\n• کد: ${resource?.code || "نامشخص"}\n• ماژول: ${
      resource?.module || "نامشخص"
    }\n\n🚨 این عمل غیرقابل بازگشت است و ممکن است بر دسترسی‌های مرتبط تأثیر بگذارد!`;

    if (!confirm(confirmMessage)) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/resources/${resourceId}`, {
        method: "DELETE",
      });

      const out = await response.json();

      if (response.ok && out.success) {
        alert("✅ منبع با موفقیت حذف شد!");
        loadResources();
      } else {
        // Show detailed error message
        const errorMessage = out.error || "خطای نامشخص در حذف منبع رخ داده است";
        alert(errorMessage);
      }
    } catch (error) {
      console.error("Error deleting resource:", error);
      alert(
        "❌ خطای شبکه!\n\nارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید."
      );
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (resource) => {
    setSelectedResource(resource);
    setEditForm({
      name: resource.name || "",
      code: resource.code || "",
      module: resource.module || "",
      description: resource.description || "",
    });
    setShowEditModal(true);
  };

  const groupResourcesByModule = () => {
    const grouped = {};
    items.forEach((resource) => {
      const module = resource.module || "سایر";
      if (!grouped[module]) grouped[module] = [];
      grouped[module].push(resource);
    });
    return grouped;
  };

  const getModuleIcon = (module) => {
    const icons = {
      System: ServerIcon,
      "User Management": TagIcon,
      Ticketing: DocumentTextIcon,
      Reports: DocumentTextIcon,
      "Cultural Programs": CubeIcon,
      Competitions: CubeIcon,
      "Staff Management": TagIcon,
    };
    return icons[module] || CubeIcon;
  };

  const getModuleColor = (module) => {
    const colors = {
      System: "blue",
      "User Management": "green",
      Ticketing: "purple",
      Reports: "yellow",
      "Cultural Programs": "pink",
      Competitions: "indigo",
      "Staff Management": "red",
    };
    return colors[module] || "gray";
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
          title="مدیریت منابع"
          subtitle="مدیریت منابع و ماژول‌های سیستم"
          icon={ServerIcon}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card">
            <div className="stat-card-value text-blue-600">{items.length}</div>
            <div className="stat-card-label">کل منابع</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-green-600">
              {new Set(items.map((r) => r.module)).size}
            </div>
            <div className="stat-card-label">ماژول‌ها</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-purple-600">
              {items.filter((r) => r.module === "System").length}
            </div>
            <div className="stat-card-label">منابع سیستم</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value text-orange-600">
              {items.filter((r) => r.module === "Ticketing").length}
            </div>
            <div className="stat-card-label">منابع تیکت</div>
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
                  placeholder="جستجو در منابع..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="search-input pr-10"
                />
              </div>

              {/* Module Filter */}
              <div className="relative">
                <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  className="filter-select pr-10"
                >
                  <option value="">همه ماژول‌ها</option>
                  {modules.map((module) => (
                    <option key={module} value={module}>
                      {module}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Add Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <div className="flex items-center justify-center w-5 h-5 bg-white/20 rounded-full">
                <PlusIcon className="h-3 w-3" />
              </div>
              ✨ منبع جدید
            </button>
          </div>
        </div>

        {/* Resources by Module */}
        <div className="space-y-6">
          {Object.entries(groupResourcesByModule()).map(
            ([moduleName, moduleResources]) => {
              const ModuleIcon = getModuleIcon(moduleName);
              const moduleColor = getModuleColor(moduleName);
              return (
                <div key={moduleName} className="data-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center bg-${moduleColor}-100`}
                      >
                        <ModuleIcon
                          className={`h-5 w-5 text-${moduleColor}-600`}
                        />
                      </div>
                      {moduleName}
                    </h3>
                    <span className="text-sm text-gray-500">
                      {moduleResources.length} منبع
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {moduleResources.map((resource) => (
                      <div
                        key={resource.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center bg-${moduleColor}-100`}
                            >
                              <CubeIcon
                                className={`h-4 w-4 text-${moduleColor}-600`}
                              />
                            </div>
                            <span className="font-medium text-gray-900">
                              {resource.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(resource)}
                              className="group relative inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                              title="ویرایش"
                            >
                              <PencilIcon className="h-4 w-4" />
                              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                ویرایش
                              </span>
                            </button>
                            <button
                              onClick={() => handleDelete(resource.id)}
                              className="group relative inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                              title="حذف"
                            >
                              <TrashIcon className="h-4 w-4" />
                              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                ⚠️ حذف
                              </span>
                            </button>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 mb-1">
                          کد: {resource.code}
                        </div>
                        {resource.description && (
                          <div className="text-xs text-gray-500">
                            {resource.description}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
          )}
        </div>

        {/* Table View */}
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
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>منبع</th>
                    <th>کد</th>
                    <th>ماژول</th>
                    <th>توضیحات</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((resource) => {
                    const ModuleIcon = getModuleIcon(resource.module);
                    const moduleColor = getModuleColor(resource.module);
                    return (
                      <tr key={resource.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <CubeIcon className="h-4 w-4 text-blue-600" />
                            </div>
                            <span className="font-medium text-gray-900">
                              {resource.name}
                            </span>
                          </div>
                        </td>
                        <td>
                          <code className="px-2 py-1 bg-gray-100 rounded text-sm">
                            {resource.code}
                          </code>
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${moduleColor}-100 text-${moduleColor}-800`}
                          >
                            <ModuleIcon className="h-3 w-3 ml-1" />
                            {resource.module || "سایر"}
                          </span>
                        </td>
                        <td>
                          <span className="text-gray-600">
                            {resource.description || "-"}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(resource)}
                              className="group relative inline-flex items-center justify-center w-9 h-9 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg transition-all duration-200 hover:shadow-md hover:scale-110"
                              title="ویرایش"
                            >
                              <PencilIcon className="h-4 w-4" />
                              <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                                ویرایش
                              </span>
                            </button>
                            <button
                              onClick={() => handleDelete(resource.id)}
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
          )}
        </div>
      </div>

      {/* Create Resource Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="منبع جدید"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام منبع *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                placeholder="نام منبع"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                کد منبع *
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="input"
                placeholder="کد منبع (انگلیسی)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ماژول *
              </label>
              <select
                required
                value={form.module}
                onChange={(e) => setForm({ ...form, module: e.target.value })}
                className="input"
              >
                <option value="">انتخاب ماژول</option>
                {modules.map((module) => (
                  <option key={module} value={module}>
                    {module}
                  </option>
                ))}
              </select>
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
                placeholder="توضیحات منبع"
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
                  <PlusIcon className="h-4 w-4" />✨ ایجاد منبع
                </div>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Resource Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="ویرایش منبع"
        size="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام منبع *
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
                کد منبع *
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
                ماژول *
              </label>
              <select
                required
                value={editForm.module}
                onChange={(e) =>
                  setEditForm({ ...editForm, module: e.target.value })
                }
                className="input"
              >
                <option value="">انتخاب ماژول</option>
                {modules.map((module) => (
                  <option key={module} value={module}>
                    {module}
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
