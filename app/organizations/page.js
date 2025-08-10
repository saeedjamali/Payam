"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Modal from "@/components/Modal";
import Pagination from "@/components/Pagination";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  BuildingOfficeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  MapIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";

export default function OrganizationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [items, setItems] = useState([]);
  const [levels, setLevels] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [form, setForm] = useState({
    name: "",
    code: "",
    levelId: "",
    parentId: "",
    description: "",
  });
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    levelId: "",
    parentId: "",
    description: "",
    isActive: true,
  });
  const [q, setQ] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [viewMode, setViewMode] = useState("tree"); // 'tree' or 'table'
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [parentSearchTerm, setParentSearchTerm] = useState("");
  const [showParentDropdown, setShowParentDropdown] = useState(false);
  const [editParentSearchTerm, setEditParentSearchTerm] = useState("");
  const [showEditParentDropdown, setShowEditParentDropdown] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    if (!isAdmin) return router.push("/dashboard");
    loadOrganizations();
  }, [session, status, router, q, levelFilter, statusFilter, page, pageSize]);

  const loadOrganizations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        pageSize: String(pageSize),
        ...(levelFilter && { levelId: levelFilter }),
        ...(statusFilter && { status: statusFilter }),
      });
      const [orgRes, levelRes] = await Promise.all([
        fetch(`/api/organizations?${params.toString()}`).then((r) => r.json()),
        fetch("/api/roles").then((r) => r.json()),
      ]);
      setItems(orgRes.organizations || []);
      setLevels(levelRes.levels || []);
      setTotal(orgRes.total || orgRes.organizations?.length || 0);
    } catch (error) {
      console.error("Error loading organizations:", error);
    } finally {
      setLoading(false);
    }
  };

  const parentsByLevel = useMemo(
    () =>
      items.reduce((acc, org) => {
        acc[org.levelId] = (acc[org.levelId] || []).concat(org);
        return acc;
      }, {}),
    [items]
  );

  const organizationTree = useMemo(() => {
    const buildTree = (parentId = null) => {
      return items
        .filter((org) => org.parentId === parentId)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((org) => ({
          ...org,
          children: buildTree(org.id),
        }));
    };
    return buildTree();
  }, [items]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/organizations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          code: form.code,
          levelId: form.levelId,
          parentId: form.parentId || null,
          description: form.description,
        }),
      }).then((r) => r.json());
      if (res.organization) {
        setShowCreateModal(false);
        setForm({
          name: "",
          code: "",
          levelId: "",
          parentId: "",
          description: "",
        });
        setParentSearchTerm("");
        setShowParentDropdown(false);
        setShowCreateModal(false);
        loadOrganizations();
      }
    } catch (error) {
      console.error("Error creating organization:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/organizations/${selectedOrganization.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      }).then((r) => r.json());
      if (res.organization) {
        setShowEditModal(false);
        setSelectedOrganization(null);
        setEditParentSearchTerm("");
        setShowEditParentDropdown(false);
        loadOrganizations();
      }
    } catch (error) {
      console.error("Error updating organization:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (orgId, orgName) => {
    const confirmMessage = `⚠️ هشدار جدی!\n\nحذف سازمان "${orgName}" عواقب جدی دارد:\n\n• تمام کاربران مرتبط با این سازمان حذف خواهند شد\n• تمام زیرمجموعه‌های این سازمان نیز حذف می‌شوند\n• تمام تیکت‌ها و داده‌های مرتبط از بین خواهند رفت\n• این عمل غیرقابل بازگشت است!\n\nآیا واقعاً می‌خواهید ادامه دهید؟`;

    if (!confirm(confirmMessage)) return;

    // تأیید دوباره
    const secondConfirm = `این آخرین فرصت شماست!\n\nبرای تأیید نهایی حذف سازمان "${orgName}"، کلمه "حذف" را تایپ کنید:`;
    const userInput = prompt(secondConfirm);

    if (userInput !== "حذف") {
      alert("عملیات حذف لغو شد.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/organizations/${orgId}`, {
        method: "DELETE",
      }).then((r) => r.json());
      if (res.success) {
        loadOrganizations();
        alert("سازمان با موفقیت حذف شد.");
      }
    } catch (error) {
      console.error("Error deleting organization:", error);
      alert("خطا در حذف سازمان!");
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (organization) => {
    setSelectedOrganization(organization);
    setEditForm({
      name: organization.name || "",
      code: organization.code || "",
      levelId: organization.levelId || "",
      parentId: organization.parentId || "",
      description: organization.description || "",
      isActive: organization.isActive ?? true,
    });

    // تنظیم search term برای سازمان والد
    if (organization.parentId) {
      const parent = items.find((org) => org.id === organization.parentId);
      setEditParentSearchTerm(parent ? parent.name : "");
    } else {
      setEditParentSearchTerm("🌱 بدون والد (ریشه)");
    }

    setShowEditModal(true);
  };

  const toggleExpanded = (orgId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(orgId)) {
      newExpanded.delete(orgId);
    } else {
      newExpanded.add(orgId);
    }
    setExpandedItems(newExpanded);
  };

  const getLevelName = (levelId) => {
    const level = levels.find((l) => l.id === levelId);
    return level ? level.name : "نامشخص";
  };

  const getFilteredParentOrganizations = () => {
    if (!form.levelId) return [];

    const currentLevel = levels.find((l) => l.id === form.levelId);
    if (!currentLevel) return [];

    // فقط سازمان‌هایی که سطح بالاتری دارند (hierarchy بیشتر)
    const eligibleOrgs = items.filter((org) => {
      const orgLevel = levels.find((l) => l.id === org.levelId);
      return orgLevel && orgLevel.hierarchy > currentLevel.hierarchy;
    });

    // فیلتر بر اساس جستجو
    if (!parentSearchTerm || parentSearchTerm === "🌱 بدون والد (ریشه)") {
      return eligibleOrgs;
    }

    return eligibleOrgs.filter(
      (org) =>
        org.name.toLowerCase().includes(parentSearchTerm.toLowerCase()) ||
        org.code.toLowerCase().includes(parentSearchTerm.toLowerCase())
    );
  };

  const getFilteredEditParentOrganizations = () => {
    if (!editForm.levelId) return [];

    const currentLevel = levels.find((l) => l.id === editForm.levelId);
    if (!currentLevel) return [];

    // فقط سازمان‌هایی که سطح بالاتری دارند (hierarchy بیشتر)
    const eligibleOrgs = items.filter((org) => {
      const orgLevel = levels.find((l) => l.id === org.levelId);
      return (
        orgLevel &&
        orgLevel.hierarchy > currentLevel.hierarchy &&
        org.id !== selectedOrganization?.id
      );
    });

    // فیلتر بر اساس جستجو
    if (
      !editParentSearchTerm ||
      editParentSearchTerm === "🌱 بدون والد (ریشه)"
    ) {
      return eligibleOrgs;
    }

    return eligibleOrgs.filter(
      (org) =>
        org.name.toLowerCase().includes(editParentSearchTerm.toLowerCase()) ||
        org.code.toLowerCase().includes(editParentSearchTerm.toLowerCase())
    );
  };

  const getParentName = (parentId) => {
    const parent = items.find((org) => org.id === parentId);
    return parent ? parent.name : "ریشه";
  };

  const getChildrenCount = (orgId) => {
    return items.filter((org) => org.parentId === orgId).length;
  };

  const renderTreeNode = (org, depth = 0) => {
    const hasChildren = org.children && org.children.length > 0;
    const isExpanded = expandedItems.has(org.id);

    return (
      <div key={org.id}>
        <div
          className="flex items-center py-3 px-4 hover:bg-gray-50 border-b border-gray-100"
          style={{ paddingRight: `${depth * 24 + 16}px` }}
        >
          <div className="flex items-center flex-1 gap-3">
            {hasChildren ? (
              <button
                onClick={() => toggleExpanded(org.id)}
                className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600"
              >
                {isExpanded ? (
                  <ChevronDownIcon className="h-4 w-4" />
                ) : (
                  <ChevronRightIcon className="h-4 w-4" />
                )}
              </button>
            ) : (
              <div className="w-5 h-5"></div>
            )}
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <BuildingOfficeIcon className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900 text-base">
                  {org.name}
                </span>
                <span className="text-sm text-gray-500 font-medium">
                  ({org.code})
                </span>
                {org.isActive ? (
                  <CheckCircleIcon className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircleIcon className="h-4 w-4 text-red-500" />
                )}
              </div>
              <div className="text-sm text-gray-600 flex items-center gap-4 mt-1">
                <span className="font-medium">{getLevelName(org.levelId)}</span>
                {hasChildren && (
                  <span className="flex items-center gap-1 text-blue-600">
                    <UsersIcon className="h-3 w-3" />
                    <span className="font-medium">
                      {org.children.length} زیرمجموعه
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => openEditModal(org)}
              className="action-btn-edit hover:bg-blue-200 hover:scale-110 transition-all duration-200"
              title="ویرایش سازمان"
            >
              <PencilIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDelete(org.id, org.name)}
              className="action-btn-delete hover:bg-red-200 hover:scale-110 transition-all duration-200"
              title="⚠️ حذف سازمان (خطرناک!)"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div>
            {org.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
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
          title="مدیریت سازمان‌ها"
          subtitle="مدیریت ساختار سازمانی و سلسله مراتب"
          icon={BuildingOfficeIcon}
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="stat-card hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <div className="stat-card-value text-blue-600 text-4xl font-bold">
              {items.length}
            </div>
            <div className="stat-card-label text-gray-700 font-semibold">
              کل سازمان‌ها
            </div>
          </div>
          <div className="stat-card hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <div className="stat-card-value text-green-600 text-4xl font-bold">
              {items.filter((org) => org.isActive).length}
            </div>
            <div className="stat-card-label text-gray-700 font-semibold">
              سازمان‌های فعال
            </div>
          </div>
          <div className="stat-card hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <div className="stat-card-value text-red-600 text-4xl font-bold">
              {items.filter((org) => !org.isActive).length}
            </div>
            <div className="stat-card-label text-gray-700 font-semibold">
              سازمان‌های غیرفعال
            </div>
          </div>
          <div className="stat-card hover:shadow-lg transition-all duration-200 transform hover:scale-105">
            <div className="stat-card-value text-purple-600 text-4xl font-bold">
              {levels.length}
            </div>
            <div className="stat-card-label text-gray-700 font-semibold">
              سطوح موجود
            </div>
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
                  placeholder="جستجو در سازمان‌ها..."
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

              {/* View Mode Toggle */}
              <div className="flex rounded-lg bg-gray-100 p-1">
                <button
                  onClick={() => setViewMode("tree")}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "tree"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  درختی
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === "table"
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  جدولی
                </button>
              </div>
            </div>

            {/* Add Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              <PlusIcon className="h-5 w-5" />
              <span>سازمان جدید</span>
            </button>
          </div>
        </div>

        {/* Organizations Display */}
        <div className="data-card">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="mr-3 text-gray-600">در حال بارگذاری...</span>
            </div>
          ) : viewMode === "tree" ? (
            /* Tree View */
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MapIcon className="h-5 w-5" />
                ساختار درختی سازمان‌ها
              </h3>
              <div className="border rounded-lg overflow-hidden">
                {organizationTree.map((org) => renderTreeNode(org))}
              </div>
            </div>
          ) : (
            /* Table View */
            <>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                نمای جدولی
              </h3>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>سازمان</th>
                      <th>سطح</th>
                      <th>والد</th>
                      <th>وضعیت</th>
                      <th>زیرمجموعه‌ها</th>
                      <th>عملیات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((org) => (
                      <tr key={org.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <BuildingOfficeIcon className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900 text-base">
                                {org.name}
                              </div>
                              <div className="text-sm text-gray-500 font-medium">
                                {org.code}
                              </div>
                              {org.description && (
                                <div className="text-xs text-gray-600 mt-1 font-normal">
                                  {org.description}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            {getLevelName(org.levelId)}
                          </span>
                        </td>
                        <td>
                          <span className="text-gray-600">
                            {org.parentId
                              ? getParentName(org.parentId)
                              : "ریشه"}
                          </span>
                        </td>
                        <td>
                          {org.isActive ? (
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
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {getChildrenCount(org.id)} زیرمجموعه
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(org)}
                              className="action-btn-edit hover:bg-blue-200 hover:scale-110 transition-all duration-200"
                              title="ویرایش سازمان"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(org.id, org.name)}
                              className="action-btn-delete hover:bg-red-200 hover:scale-110 transition-all duration-200"
                              title="⚠️ حذف سازمان (خطرناک!)"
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

      {/* Create Organization Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="🏢 ایجاد سازمان جدید"
        size="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🏢 نام سازمان *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input text-base font-medium"
                placeholder="نام سازمان را وارد کنید"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🏷️ کد سازمان *
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="input text-base font-medium"
                placeholder="کد یکتا برای سازمان"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                📊 سطح سازمانی *
              </label>
              <select
                required
                value={form.levelId}
                onChange={(e) => setForm({ ...form, levelId: e.target.value })}
                className="input text-base font-medium"
              >
                <option value="">انتخاب سطح سازمانی</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🔗 سازمان والد
              </label>
              <div className="relative parent-dropdown-container">
                <input
                  type="text"
                  value={parentSearchTerm}
                  onChange={(e) => setParentSearchTerm(e.target.value)}
                  onFocus={() => setShowParentDropdown(true)}
                  onBlur={() =>
                    setTimeout(() => setShowParentDropdown(false), 100)
                  }
                  placeholder="جستجو و انتخاب سازمان والد..."
                  className="input text-base font-medium pr-10"
                />
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                {showParentDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    <div
                      className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setForm({ ...form, parentId: "" });
                        setParentSearchTerm("🌱 بدون والد (ریشه)");
                        setShowParentDropdown(false);
                      }}
                    >
                      🌱 بدون والد (ریشه)
                    </div>
                    {getFilteredParentOrganizations().map((org) => (
                      <div
                        key={org.id}
                        className="px-3 py-2 hover:bg-gray-50 cursor-pointer"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setForm({ ...form, parentId: org.id });
                          setParentSearchTerm(org.name);
                          setShowParentDropdown(false);
                        }}
                      >
                        <div className="font-medium">{org.name}</div>
                        <div className="text-xs text-gray-500">
                          {getLevelName(org.levelId)}
                        </div>
                      </div>
                    ))}
                    {getFilteredParentOrganizations().length === 0 &&
                      parentSearchTerm && (
                        <div className="px-3 py-2 text-gray-500 text-center">
                          هیچ سازمانی یافت نشد
                        </div>
                      )}
                  </div>
                )}
              </div>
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
                placeholder="توضیحات تکمیلی درباره سازمان..."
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
              {loading ? "⏳ در حال ایجاد..." : "✅ ایجاد سازمان"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Organization Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="✏️ ویرایش سازمان"
        size="lg"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                نام سازمان *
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
                کد سازمان *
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
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-2">
                🔗 سازمان والد
              </label>
              <div className="relative edit-parent-dropdown-container">
                <input
                  type="text"
                  value={editParentSearchTerm}
                  onChange={(e) => setEditParentSearchTerm(e.target.value)}
                  onFocus={() => setShowEditParentDropdown(true)}
                  onBlur={() =>
                    setTimeout(() => setShowEditParentDropdown(false), 100)
                  }
                  placeholder="جستجو و انتخاب سازمان والد..."
                  className="input text-base font-medium pr-10"
                />
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                {showEditParentDropdown && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    <div
                      className="px-3 py-2 hover:bg-gray-50 cursor-pointer border-b"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setEditForm({ ...editForm, parentId: "" });
                        setEditParentSearchTerm("🌱 بدون والد (ریشه)");
                        setShowEditParentDropdown(false);
                      }}
                    >
                      🌱 بدون والد (ریشه)
                    </div>
                    {getFilteredEditParentOrganizations().map((org) => (
                      <div
                        key={org.id}
                        className="px-3 py-2 hover:bg-gray-50 cursor-pointer"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setEditForm({ ...editForm, parentId: org.id });
                          setEditParentSearchTerm(org.name);
                          setShowEditParentDropdown(false);
                        }}
                      >
                        <div className="font-medium">{org.name}</div>
                        <div className="text-xs text-gray-500">
                          {getLevelName(org.levelId)}
                        </div>
                      </div>
                    ))}
                    {getFilteredEditParentOrganizations().length === 0 &&
                      editParentSearchTerm && (
                        <div className="px-3 py-2 text-gray-500 text-center">
                          هیچ سازمانی یافت نشد
                        </div>
                      )}
                  </div>
                )}
              </div>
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
                  سازمان فعال باشد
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
    </DashboardLayout>
  );
}
