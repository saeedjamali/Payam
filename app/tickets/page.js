"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Pagination from "@/components/Pagination";
import Modal from "@/components/Modal";
import {
  PlusIcon,
  EyeIcon,
  PaperClipIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  PhotoIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

export default function TicketsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [priorityFilter, setPriorityFilter] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [total, setTotal] = React.useState(0);
  const [tickets, setTickets] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [statistics, setStatistics] = React.useState(null);

  const [attachments, setAttachments] = React.useState([]);
  const [uploading, setUploading] = React.useState(false);
  const [availableRoles, setAvailableRoles] = React.useState([]);
  const [assignableUsers, setAssignableUsers] = React.useState([]);
  const [selectedRoleId, setSelectedRoleId] = React.useState("");

  const [form, setForm] = React.useState({
    title: "",
    description: "",
    categoryId: "",
    personnelCode: "",
    organizationCode: "",
    priority: "NORMAL",
    type: "PUBLIC",
    assignedToUserId: "",
  });

  // Category hierarchy states
  const [categoryLevels, setCategoryLevels] = React.useState([]);
  const [selectedCategoryLevels, setSelectedCategoryLevels] = React.useState(
    []
  );

  // Knowledge base suggestions states
  const [knowledgeSuggestions, setKnowledgeSuggestions] = React.useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = React.useState(null);
  const [showSuggestions, setShowSuggestions] = React.useState(false);

  React.useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
  }, [status, session, router]);

  const loadTickets = React.useCallback(async () => {
    try {
      const params = new URLSearchParams({
        q,
        page: String(page),
        pageSize: String(pageSize),
      });
      if (statusFilter) params.set("status", statusFilter);
      if (priorityFilter) params.set("priority", priorityFilter);
      if (categoryFilter) params.set("categoryId", categoryFilter);

      const res = await fetch(`/api/tickets?${params.toString()}`).then((r) =>
        r.json()
      );
      setTickets(res.tickets || []);
      setTotal(res.total || 0);
      setStatistics(res.statistics || null);
    } catch (error) {
      console.error("Error loading tickets:", error);
    }
  }, [q, page, pageSize, statusFilter, priorityFilter, categoryFilter]);

  React.useEffect(() => {
    if (!session) return;
    loadTickets();
  }, [session, loadTickets]);

  const loadCategories = React.useCallback(async () => {
    try {
      const res = await fetch("/api/tickets/categories").then((r) => r.json());
      const allCategories = res.categories || [];
      setCategories(allCategories);

      // Build category hierarchy levels
      const levels = buildCategoryLevels(allCategories);
      setCategoryLevels(levels);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  }, []);

  function buildCategoryLevels(categories) {
    const rootCategories = categories.filter((cat) => !cat.parentId);
    const levels = [];

    if (rootCategories.length > 0) {
      levels.push({
        level: 0,
        categories: rootCategories,
        label: "دسته اصلی",
      });

      // Build subsequent levels based on hierarchy
      let currentLevel = 0;
      let hasMore = true;

      while (hasMore && currentLevel < 5) {
        // Max 5 levels
        const nextLevelCategories = [];

        if (currentLevel === 0) {
          // Get all children of root categories
          rootCategories.forEach((root) => {
            if (root.children && root.children.length > 0) {
              nextLevelCategories.push(...root.children);
            }
          });
        } else {
          // Get children of previous level selected categories
          const prevLevel = levels[currentLevel];
          if (prevLevel && prevLevel.categories) {
            prevLevel.categories.forEach((cat) => {
              if (cat.children && cat.children.length > 0) {
                nextLevelCategories.push(...cat.children);
              }
            });
          }
        }

        if (nextLevelCategories.length > 0) {
          levels.push({
            level: currentLevel + 1,
            categories: nextLevelCategories,
            label: `زیردسته سطح ${currentLevel + 1}`,
          });
          currentLevel++;
        } else {
          hasMore = false;
        }
      }
    }

    return levels;
  }

  function handleCategorySelection(level, categoryId) {
    const newSelectedLevels = [...selectedCategoryLevels];

    // Update selection for this level
    newSelectedLevels[level] = categoryId;

    // Clear selections for levels below this one
    for (let i = level + 1; i < newSelectedLevels.length; i++) {
      newSelectedLevels[i] = "";
    }

    setSelectedCategoryLevels(newSelectedLevels);

    // Find the actual category and its children
    const selectedCategory = findCategoryById(categories, categoryId);
    if (selectedCategory) {
      // Update form with the selected category
      setForm((prev) => ({ ...prev, categoryId }));

      // Update available options for next level
      updateCategoryLevelsForSelection(level, selectedCategory);
    }
  }

  function findCategoryById(categoryList, id) {
    for (const cat of categoryList) {
      if (cat.id === id) return cat;
      if (cat.children) {
        const found = findCategoryById(cat.children, id);
        if (found) return found;
      }
    }
    return null;
  }

  function updateCategoryLevelsForSelection(selectedLevel, selectedCategory) {
    const newLevels = [...categoryLevels];

    // Update next level with children of selected category
    if (selectedCategory.children && selectedCategory.children.length > 0) {
      const nextLevelIndex = selectedLevel + 1;
      if (nextLevelIndex < newLevels.length) {
        newLevels[nextLevelIndex] = {
          ...newLevels[nextLevelIndex],
          categories: selectedCategory.children,
        };
      } else {
        // Add new level
        newLevels.push({
          level: nextLevelIndex,
          categories: selectedCategory.children,
          label: `زیردسته سطح ${nextLevelIndex}`,
        });
      }
    }

    // Remove levels beyond the children level
    if (selectedCategory.children && selectedCategory.children.length === 0) {
      newLevels.splice(selectedLevel + 1);
    }

    setCategoryLevels(newLevels);
  }

  async function loadAvailableRoles() {
    try {
      const res = await fetch(
        "/api/tickets/assignable-users?direction=up"
      ).then((r) => r.json());
      setAvailableRoles(res.roles || []);
    } catch (error) {
      console.error("Error loading available roles:", error);
    }
  }

  async function loadUsersByRole(roleId) {
    if (!roleId) {
      setAssignableUsers([]);
      return;
    }
    try {
      const res = await fetch(
        `/api/tickets/assignable-users?direction=up&roleId=${roleId}`
      ).then((r) => r.json());
      setAssignableUsers(res.users || []);
    } catch (error) {
      console.error("Error loading users by role:", error);
    }
  }

  const searchKnowledgeBase = React.useCallback(async () => {
    if (!form.categoryId && !form.title && !form.description) {
      setKnowledgeSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoadingSuggestions(true);
    try {
      const res = await fetch("/api/knowledge-base/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: form.categoryId,
          title: form.title,
          description: form.description,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setKnowledgeSuggestions(data.suggestions || []);
        setShowSuggestions(data.suggestions.length > 0);
      }
    } catch (error) {
      console.error("Error fetching knowledge suggestions:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  }, [form.categoryId, form.title, form.description]);

  React.useEffect(() => {
    loadCategories();
    loadAvailableRoles();
    // Auto-populate organization code from current user's primary organization
    if (session?.user?.primaryOrganization?.code) {
      setForm((prev) => ({
        ...prev,
        organizationCode: session.user.primaryOrganization.code,
      }));
    }
  }, [session, loadCategories]);

  // Load users when role is selected
  React.useEffect(() => {
    loadUsersByRole(selectedRoleId);
  }, [selectedRoleId]);

  // Search knowledge base when form changes
  React.useEffect(() => {
    const timer = setTimeout(() => {
      searchKnowledgeBase();
    }, 500); // Debounce برای بهینه‌سازی

    return () => clearTimeout(timer);
  }, [searchKnowledgeBase]);

  const rateSuggestion = React.useCallback(async (entryId, isHelpful) => {
    try {
      const res = await fetch("/api/knowledge-base/suggestions/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entryId,
          isHelpful,
          ticketId: null, // خودکار پر می‌شود بعد از ایجاد تیکت
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // به‌روزرسانی امتیاز در لیست محلی
        setKnowledgeSuggestions((prev) =>
          prev.map((suggestion) =>
            suggestion.id === entryId
              ? {
                  ...suggestion,
                  helpfulCount: data.entry.helpfulCount,
                  totalRatings: data.entry.totalRatings,
                  helpfulPercentage: data.entry.helpfulPercentage,
                  userRating: isHelpful,
                }
              : suggestion
          )
        );

        if (isHelpful) {
          setSelectedSuggestion(entryId);
          alert("✅ از پاسخ شما متشکریم! این پاسخ به عنوان مفید ثبت شد.");
        }
      }
    } catch (error) {
      console.error("Error rating suggestion:", error);
      alert("خطا در ثبت امتیاز");
    }
  }, []);

  async function handleFileUpload(files) {
    setUploading(true);
    const newAttachments = [];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        }).then((r) => r.json());

        if (res.url) {
          newAttachments.push(res);
        }
      } catch (error) {
        console.error("Upload error:", error);
        alert(`خطا در آپلود فایل ${file.name}`);
      }
    }

    setAttachments((prev) => [...prev, ...newAttachments]);
    setUploading(false);
  }

  async function createTicket(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        attachments,
      };

      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then((r) => r.json());

      if (res.ticket) {
        setShowCreateModal(false);
        setForm({
          title: "",
          description: "",
          categoryId: "",
          personnelCode: "",
          organizationCode: session?.user?.primaryOrganization?.code || "",
          priority: "NORMAL",
          type: "PUBLIC",
          assignedToUserId: "",
        });
        setSelectedRoleId("");
        setAttachments([]);
        setKnowledgeSuggestions([]);
        setSelectedCategoryLevels([]);
        loadTickets();
      } else if (res.error) {
        alert(res.error);
      }
    } catch (error) {
      console.error("Create ticket error:", error);
      alert("خطا در ایجاد تیکت");
    }
  }

  function getPriorityIcon(priority) {
    switch (priority) {
      case "IMMEDIATE":
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-600" />;
      case "URGENT":
        return <ExclamationTriangleIcon className="h-4 w-4 text-orange-600" />;
      default:
        return <ClockIcon className="h-4 w-4 text-gray-600" />;
    }
  }

  function getStatusIcon(status) {
    switch (status) {
      case "NEW":
        return <ClockIcon className="h-4 w-4 text-blue-600" />;
      case "OPEN":
        return <EyeIcon className="h-4 w-4 text-blue-500" />;
      case "IN_PROGRESS":
        return <ClockIcon className="h-4 w-4 text-yellow-600" />;
      case "RESOLVED":
        return <CheckCircleIcon className="h-4 w-4 text-green-600" />;
      case "CLOSED":
        return <CheckCircleIcon className="h-4 w-4 text-gray-600" />;
      case "REOPENED":
        return <ClockIcon className="h-4 w-4 text-orange-600" />;
      case "ON_HOLD":
        return <ClockIcon className="h-4 w-4 text-purple-600" />;
      case "CANCELLED":
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-600" />;
      default:
        return <ClockIcon className="h-4 w-4 text-gray-600" />;
    }
  }

  function getPriorityText(priority) {
    switch (priority) {
      case "IMMEDIATE":
        return "آنی";
      case "URGENT":
        return "فوری";
      case "NORMAL":
        return "عادی";
      default:
        return priority;
    }
  }

  function getStatusText(status) {
    switch (status) {
      case "NEW":
        return "جدید";
      case "OPEN":
        return "باز";
      case "IN_PROGRESS":
        return "در حال انجام";
      case "RESOLVED":
        return "حل شده";
      case "CLOSED":
        return "بسته";
      case "REOPENED":
        return "بازگشایی شده";
      case "ON_HOLD":
        return "در انتظار";
      case "CANCELLED":
        return "لغو شده";
      case "REFERRAL":
        return "ارجاع شده";
      default:
        return status;
    }
  }

  function flattenCategories(cats, prefix = "") {
    let result = [];
    cats.forEach((cat) => {
      result.push({ ...cat, displayName: prefix + cat.name });
      if (cat.children && cat.children.length > 0) {
        result = result.concat(
          flattenCategories(cat.children, prefix + cat.name + " > ")
        );
      }
    });
    return result;
  }

  const flatCategories = flattenCategories(
    categories.filter((c) => !c.parentId)
  );

  if (status === "loading" || !session) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="card">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <SectionHeader
              title="تیکت‌ها"
              subtitle="مدیریت و پیگیری تیکت‌های سیستم"
              icon={ChatBubbleLeftRightIcon}
            />

            <div className="flex items-center justify-end">
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
              >
                <PlusIcon className="h-5 w-5" />✨ ایجاد تیکت جدید
              </button>
            </div>
          </div>

          {/* Filters Row */}
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-64">
                <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  className="input h-10 w-full pr-10"
                  placeholder="جستجو در تیکت‌ها..."
                  value={q}
                  onChange={(e) => {
                    setPage(1);
                    setQ(e.target.value);
                  }}
                />
              </div>

              <select
                className="input h-10 w-auto min-w-32"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
              >
                <option value="">همه وضعیت‌ها</option>
                <option value="NEW">جدید</option>
                <option value="OPEN">باز</option>
                <option value="IN_PROGRESS">در حال انجام</option>
                <option value="RESOLVED">حل شده</option>
                <option value="CLOSED">بسته</option>
                <option value="REOPENED">بازگشایی شده</option>
                <option value="ON_HOLD">در انتظار</option>
                <option value="CANCELLED">لغو شده</option>
                <option value="REFERRAL">ارجاع شده</option>
              </select>

              <select
                className="input h-10 w-auto min-w-32"
                value={priorityFilter}
                onChange={(e) => {
                  setPage(1);
                  setPriorityFilter(e.target.value);
                }}
              >
                <option value="">همه اولویت‌ها</option>
                <option value="IMMEDIATE">آنی</option>
                <option value="URGENT">فوری</option>
                <option value="NORMAL">عادی</option>
              </select>

              <select
                className="input h-10 w-auto min-w-32"
                value={categoryFilter}
                onChange={(e) => {
                  setPage(1);
                  setCategoryFilter(e.target.value);
                }}
              >
                <option value="">همه دسته‌ها</option>
                {flatCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Statistics for ticket_report role users */}
          {statistics && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                📊 آمار تیکت‌های سازمان و سطوح پایین‌تر
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Status Statistics */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h4 className="font-medium text-gray-900 mb-3">
                    📈 وضعیت تیکت‌ها
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(statistics.byStatus).map(
                      ([status, count]) => (
                        <div
                          key={status}
                          className="flex justify-between items-center"
                        >
                          <span className="text-sm text-gray-600">
                            {getStatusText(status)}
                          </span>
                          <span className="badge bg-blue-100 text-blue-800">
                            {count}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Priority Statistics */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h4 className="font-medium text-gray-900 mb-3">
                    ⚡ اولویت تیکت‌ها
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(statistics.byPriority).map(
                      ([priority, count]) => (
                        <div
                          key={priority}
                          className="flex justify-between items-center"
                        >
                          <span className="text-sm text-gray-600">
                            {getPriorityText(priority)}
                          </span>
                          <span className="badge bg-orange-100 text-orange-800">
                            {count}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Organization Coverage */}
                <div className="bg-white rounded-lg p-4 shadow-sm">
                  <h4 className="font-medium text-gray-900 mb-3">
                    🏢 پوشش سازمانی
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">
                        سازمان‌های قابل دسترس
                      </span>
                      <span className="badge bg-green-100 text-green-800">
                        {statistics.accessibleOrganizations}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">کل تیکت‌ها</span>
                      <span className="badge bg-purple-100 text-purple-800">
                        {total}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>عنوان</th>
                  <th>دسته</th>
                  <th>اولویت</th>
                  <th>وضعیت</th>
                  <th>ارسال‌کننده</th>
                  <th>پیام‌ها</th>
                  <th>آخرین فعالیت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            {ticket.title}
                          </h3>
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {ticket.description}
                          </p>
                          {ticket.attachments &&
                            ticket.attachments.length > 0 && (
                              <div className="flex items-center gap-1 mt-1">
                                <PaperClipIcon className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  {ticket.attachments.length} فایل
                                </span>
                              </div>
                            )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-secondary">
                        {ticket.category?.name || "بدون دسته"}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {getPriorityIcon(ticket.priority)}
                        <span className="text-sm">
                          {getPriorityText(ticket.priority)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(ticket.status)}
                        <span className="text-sm">
                          {getStatusText(ticket.status)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div>
                        <p className="font-medium">
                          {ticket.sender?.firstName} {ticket.sender?.lastName}
                        </p>
                        {ticket.personnelCode && (
                          <p className="text-xs text-gray-500">
                            کد: {ticket.personnelCode}
                          </p>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <ChatBubbleLeftRightIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">
                          {ticket._count?.messages || 0}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-gray-500">
                        {new Date(ticket.lastActivityAt).toLocaleString(
                          "fa-IR"
                        )}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => router.push(`/tickets/${ticket.id}`)}
                          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                          title="مشاهده جزئیات"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {tickets.length === 0 && (
              <div className="text-center py-12">
                <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">هیچ تیکتی یافت نشد</p>
              </div>
            )}

            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onPageSizeChange={(n) => {
                setPage(1);
                setPageSize(n);
              }}
            />
          </div>
        </div>
      </div>

      {/* Create Ticket Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setForm({
            title: "",
            description: "",
            categoryId: "",
            personnelCode: "",
            organizationCode: session?.user?.primaryOrganization?.code || "",
            priority: "NORMAL",
            type: "PUBLIC",
          });
          setAttachments([]);
          setKnowledgeSuggestions([]);
          setSelectedCategoryLevels([]);
        }}
        title="📝 ایجاد تیکت جدید"
        size="lg"
      >
        <form onSubmit={createTicket} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <span className="text-blue-600">📝</span>
                عنوان تیکت *
              </label>
              <input
                type="text"
                className="input w-full"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                placeholder="عنوان مختصر و واضح از مشکل..."
              />
            </div>

            {/* Hierarchical Category Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <span className="text-green-600">📂</span>
                دسته‌بندی (انتخاب سلسله مراتبی)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {categoryLevels.map((levelData, levelIndex) => {
                  const availableCategories =
                    levelIndex === 0
                      ? levelData.categories
                      : selectedCategoryLevels[levelIndex - 1]
                      ? findCategoryById(
                          categories,
                          selectedCategoryLevels[levelIndex - 1]
                        )?.children || []
                      : [];

                  return (
                    <div key={levelIndex}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {levelData.label}
                      </label>
                      <select
                        className="input w-full text-sm"
                        value={selectedCategoryLevels[levelIndex] || ""}
                        onChange={(e) =>
                          handleCategorySelection(levelIndex, e.target.value)
                        }
                        disabled={
                          levelIndex > 0 &&
                          !selectedCategoryLevels[levelIndex - 1]
                        }
                      >
                        <option value="">
                          {levelIndex === 0
                            ? "انتخاب دسته اصلی"
                            : "انتخاب زیردسته"}
                        </option>
                        {availableCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
              {form.categoryId && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700">
                    ✅ دسته انتخاب شده:{" "}
                    <span className="font-medium">
                      {findCategoryById(categories, form.categoryId)?.name}
                    </span>
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-orange-600">⚡</span>
                  اولویت
                </label>
                <select
                  className="input w-full"
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                >
                  <option value="NORMAL">عادی</option>
                  <option value="URGENT">فوری</option>
                  <option value="IMMEDIATE">آنی</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-purple-600">🎯</span>
                  نوع تیکت
                </label>
                <select
                  className="input w-full"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="PUBLIC">عمومی</option>
                  <option value="CASE">موردی</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-gray-600">👤</span>
                  کد پرسنلی
                </label>
                <input
                  type="text"
                  className="input w-full"
                  value={form.personnelCode}
                  onChange={(e) =>
                    setForm({ ...form, personnelCode: e.target.value })
                  }
                  placeholder="کد پرسنلی (اختیاری)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <span className="text-blue-600">🏢</span>
                  کد سازمان
                </label>
                <input
                  type="text"
                  className="input w-full bg-gray-50 cursor-not-allowed"
                  value={form.organizationCode}
                  disabled
                  title="این فیلد از اطلاعات سازمان جاری شما تکمیل می‌شود"
                  placeholder="کد سازمان از پروفایل کاربر..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 از سازمان جاری شما
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-red-600">📋</span>
              شرح مشکل *
            </label>
            <textarea
              className="input w-full"
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
              placeholder="توضیح کامل و دقیق از مشکل، شرایط بروز، و مراحل تکرار..."
            />
          </div>

          {/* Knowledge Base Suggestions - Compact Version */}
          {showSuggestions && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-blue-600">💡</span>
                  <h3 className="font-medium text-blue-900 text-sm">
                    پیشنهادات پایگاه دانش ({knowledgeSuggestions.length})
                  </h3>
                  {loadingSuggestions && (
                    <div className="animate-spin h-3 w-3 border border-blue-600 border-t-transparent rounded-full"></div>
                  )}
                </div>
              </div>

              {knowledgeSuggestions.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs text-blue-700">
                    ✨ ممکن است این راه‌حل‌ها مشکل شما را برطرف کنند
                  </p>

                  {knowledgeSuggestions.slice(0, 3).map((suggestion, index) => (
                    <div
                      key={suggestion.id}
                      className={`bg-white border rounded-md p-2 text-xs transition-all hover:shadow-sm ${
                        selectedSuggestion === suggestion.id
                          ? "border-green-300 bg-green-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium text-gray-900 text-xs flex-1 ml-2">
                          {index + 1}. {suggestion.title}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                          <span>👍 {suggestion.helpfulPercentage}%</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                        {suggestion.content.substring(0, 100)}...
                      </p>

                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() =>
                            window.open(
                              `/knowledge-base/${suggestion.id}`,
                              "_blank"
                            )
                          }
                          className="text-xs text-blue-600 hover:text-blue-800 underline"
                        >
                          📖 مشاهده کامل
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => rateSuggestion(suggestion.id, true)}
                            className={`px-2 py-1 text-xs rounded transition-colors ${
                              suggestion.userRating === true
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-600 hover:bg-green-50"
                            }`}
                          >
                            👍
                          </button>
                          <button
                            type="button"
                            onClick={() => rateSuggestion(suggestion.id, false)}
                            className={`px-2 py-1 text-xs rounded transition-colors ${
                              suggestion.userRating === false
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-600 hover:bg-red-50"
                            }`}
                          >
                            👎
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {knowledgeSuggestions.length > 3 && (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setShowSuggestions(false)}
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        + {knowledgeSuggestions.length - 3} پیشنهاد دیگر (بستن)
                      </button>
                    </div>
                  )}

                  <div className="text-xs text-blue-600 bg-blue-100 p-2 rounded text-center">
                    💡 اگر راه‌حل‌ها کافی نبودند، تیکت خود را ثبت کنید
                  </div>
                </div>
              ) : (
                !loadingSuggestions && (
                  <p className="text-xs text-blue-600 text-center">
                    هیچ پیشنهادی یافت نشد
                  </p>
                )
              )}
            </div>
          )}

          {/* Recipient Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-indigo-600">👥</span>
              انتخاب دریافت‌کننده تیکت *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  نقش دریافت‌کننده
                </label>
                <select
                  className="input w-full text-sm"
                  value={selectedRoleId}
                  onChange={(e) => {
                    setSelectedRoleId(e.target.value);
                    setForm({ ...form, assignedToUserId: "" });
                  }}
                  required
                >
                  <option value="">انتخاب نقش</option>
                  {availableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name} ({role.level?.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-600 mb-1">
                  کاربر دریافت‌کننده
                </label>
                <select
                  className="input w-full text-sm"
                  value={form.assignedToUserId}
                  onChange={(e) => {
                    setForm({ ...form, assignedToUserId: e.target.value });
                  }}
                  disabled={!selectedRoleId}
                  required
                >
                  <option value="">
                    {selectedRoleId
                      ? "انتخاب کاربر"
                      : "ابتدا نقش را انتخاب کنید"}
                  </option>
                  {assignableUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName}`
                        : user.fullName || user.username}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-green-600">📎</span>
              پیوست تصاویر (حداکثر 5MB)
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleFileUpload(Array.from(e.target.files))}
              className="input w-full"
              disabled={uploading}
            />
            {uploading && (
              <p className="text-sm text-blue-600 mt-1">در حال آپلود...</p>
            )}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-gray-100 rounded p-2"
                  >
                    <PhotoIcon className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{att.filename}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-red-600 hover:text-red-800"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-all duration-200"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
            >
              <PlusIcon className="h-4 w-4" />
              ایجاد تیکت
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
