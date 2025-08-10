"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckIcon,
  XMarkIcon,
  StarIcon,
  TagIcon,
  DocumentTextIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
} from "@heroicons/react/24/outline";
import { CheckIcon as CheckIconSolid } from "@heroicons/react/24/solid";

export default function KnowledgeBasePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [entries, setEntries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [contentSearch, setContentSearch] = useState("");
  const [tagsSearch, setTagsSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [showApprovedOnly, setShowApprovedOnly] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  // Form states
  const [form, setForm] = useState({
    title: "",
    content: "",
    categoryId: "",
    tags: "",
  });

  const loadEntries = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(searchTerm && { titleSearch: searchTerm }),
        ...(contentSearch && { contentSearch: contentSearch }),
        ...(tagsSearch && { tagsSearch: tagsSearch }),
        ...(selectedCategory && { categoryId: selectedCategory }),
        ...(authorFilter && { authorId: authorFilter }),
        ...(showApprovedOnly && { approved: "true" }),
      });

      const response = await fetch(`/api/knowledge-base?${params}`);
      const data = await response.json();

      if (data.entries) {
        setEntries(data.entries);
        setPagination(data.pagination);
      } else {
        throw new Error(data.error || "خطا در دریافت داده‌ها");
      }
    } catch (error) {
      console.error("Error loading entries:", error);
      alert("خطا در دریافت ورودی‌های پایگاه دانش");
    } finally {
      setLoading(false);
    }
  }, [
    pagination.page,
    pagination.limit,
    searchTerm,
    contentSearch,
    tagsSearch,
    selectedCategory,
    authorFilter,
    showApprovedOnly,
  ]);

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/ticket-categories");
      const data = await response.json();
      if (data.categories) {
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  }, []);

  const loadAuthors = useCallback(async () => {
    try {
      const response = await fetch("/api/knowledge-base/authors");
      const data = await response.json();
      if (data.authors) {
        setAuthors(data.authors);
      } else {
        throw new Error(data.error || "خطا در دریافت نویسندگان");
      }
    } catch (error) {
      console.error("Error loading authors:", error);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      loadEntries();
      loadCategories();
      loadAuthors();
    }
  }, [status, loadEntries, loadCategories, loadAuthors]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          categoryId: form.categoryId || null,
          tags: form.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setShowCreateModal(false);
        setForm({ title: "", content: "", categoryId: "", tags: "" });
        loadEntries();
        alert(data.message);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error creating entry:", error);
      alert(error.message || "خطا در ایجاد ورودی");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/knowledge-base/${selectedEntry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          categoryId: form.categoryId || null,
          tags: form.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setShowEditModal(false);
        setSelectedEntry(null);
        setForm({ title: "", content: "", categoryId: "", tags: "" });
        loadEntries();
        alert(data.message);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error updating entry:", error);
      alert(error.message || "خطا در ویرایش ورودی");
    }
  };

  const handleApprove = async (id, isApproved) => {
    try {
      const response = await fetch(`/api/knowledge-base/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved }),
      });

      const data = await response.json();
      if (data.success) {
        loadEntries();
        alert(`ورودی ${isApproved ? "تایید" : "رد"} شد`);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error approving entry:", error);
      alert(error.message || "خطا در تغییر وضعیت");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("آیا از حذف این ورودی اطمینان دارید؟")) return;

    try {
      const response = await fetch(`/api/knowledge-base/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      if (data.success) {
        loadEntries();
        alert(data.message);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error deleting entry:", error);
      alert(error.message || "خطا در حذف ورودی");
    }
  };

  const openEditModal = (entry) => {
    setSelectedEntry(entry);
    setForm({
      title: entry.title,
      content: entry.content,
      categoryId: entry.categoryId || "",
      tags: entry.tags.join(", "),
    });
    setShowEditModal(true);
  };

  const openViewModal = async (entry) => {
    try {
      const response = await fetch(`/api/knowledge-base/${entry.id}`);
      const data = await response.json();
      if (data.entry) {
        setSelectedEntry(data.entry);
        setShowViewModal(true);
      }
    } catch (error) {
      console.error("Error loading entry details:", error);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/auth/login");
    return null;
  }

  return (
    <div
      className="min-h-screen bg-gray-50 p-6"
      style={{ fontFamily: "Vazir, sans-serif" }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                📚 مدیریت پایگاه دانش
              </h1>
              <p className="text-gray-600">
                مدیریت پاسخ‌های استاندارد و دانش سازمانی
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2"
            >
              <PlusIcon className="h-5 w-5" />
              ورودی جدید
            </button>
          </div>
        </div>

        {/* Advanced Search Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="space-y-4">
            {/* Search Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="جستجو در عنوان..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="relative">
                <DocumentTextIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="جستجو در محتوا..."
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="relative">
                <TagIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="جستجو در برچسب‌ها..."
                  value={tagsSearch}
                  onChange={(e) => setTagsSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={authorFilter}
                onChange={(e) => setAuthorFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">همه نویسندگان</option>
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.firstName} {author.lastName}
                  </option>
                ))}
              </select>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showApprovedOnly}
                  onChange={(e) => setShowApprovedOnly(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">فقط تایید شده‌ها</span>
              </label>

              <button
                onClick={() => {
                  setSearchTerm("");
                  setContentSearch("");
                  setTagsSearch("");
                  setSelectedCategory("");
                  setAuthorFilter("");
                  setShowApprovedOnly(false);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                <XMarkIcon className="h-4 w-4" />
                پاک کردن فیلترها
              </button>
            </div>

            {/* Quick Stats */}
            {entries.length > 0 && (
              <div className="border-t pt-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>
                    {pagination.total} ورودی یافت شد
                    {(searchTerm ||
                      contentSearch ||
                      tagsSearch ||
                      selectedCategory ||
                      authorFilter) &&
                      " (فیلتر شده)"}
                  </span>
                  {pagination.total > 0 && (
                    <span>
                      صفحه {pagination.page} از {pagination.pages}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Entries Table */}
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عنوان
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    دسته‌بندی
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    نویسنده
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    منبع
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    وضعیت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    آمار
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاریخ ایجاد
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-4 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      </div>
                    </td>
                  </tr>
                ) : entries.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-6 py-4 text-center text-gray-500"
                    >
                      هیچ ورودی‌ای یافت نشد
                    </td>
                  </tr>
                ) : (
                  entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <DocumentTextIcon className="h-5 w-5 text-gray-400 ml-2" />
                          <div>
                            <div className="font-medium text-gray-900">
                              {entry.title}
                            </div>
                            {entry.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {entry.tags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    <TagIcon className="h-3 w-3 mr-1" />
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {entry.category?.name || "بدون دسته‌بندی"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {entry.author.firstName} {entry.author.lastName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {entry.sourceTicket ? (
                          <div className="flex items-center gap-2">
                            {/* <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800">
                              <DocumentTextIcon className="h-3 w-3 ml-1" />
                              تیکت
                            </span> */}
                            <div className="flex items-center gap-2">
                              {/* <span className="text-xs text-gray-600">
                                #{entry.sourceTicket.id.slice(-8)}
                              </span> */}
                              <button
                                onClick={() =>
                                  window.open(
                                    `/tickets/${entry.sourceTicket.id}`,
                                    "_blank"
                                  )
                                }
                                className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50 transition-colors"
                                title={`مشاهده تیکت: ${entry.sourceTicket.title}`}
                              >
                                <DocumentTextIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">
                            ایجاد دستی
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {entry.isApproved ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckIconSolid className="h-3 w-3 mr-1" />
                            تایید شده
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            در انتظار تایید
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center">
                            <HandThumbUpIcon className="h-4 w-4 text-green-500 ml-1" />
                            {entry.helpfulCount}
                          </span>
                          <span className="flex items-center">
                            <EyeIcon className="h-4 w-4 text-blue-500 ml-1" />
                            {entry.viewCount}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(entry.createdAt).toLocaleDateString("fa-IR")}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openViewModal(entry)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                            title="مشاهده"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(entry)}
                            className="text-amber-600 hover:text-amber-900 p-1 rounded hover:bg-amber-50"
                            title="ویرایش"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          {!entry.isApproved && (
                            <button
                              onClick={() => handleApprove(entry.id, true)}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                              title="تایید"
                            >
                              <CheckIcon className="h-4 w-4" />
                            </button>
                          )}
                          {entry.isApproved && (
                            <button
                              onClick={() => handleApprove(entry.id, false)}
                              className="text-orange-600 hover:text-orange-900 p-1 rounded hover:bg-orange-50"
                              title="لغو تایید"
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(entry.id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                            title="حذف"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.max(1, prev.page - 1),
                      }))
                    }
                    disabled={pagination.page === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    قبلی
                  </button>
                  <button
                    onClick={() =>
                      setPagination((prev) => ({
                        ...prev,
                        page: Math.min(prev.pages, prev.page + 1),
                      }))
                    }
                    disabled={pagination.page === pagination.pages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    بعدی
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      نمایش{" "}
                      <span className="font-medium">
                        {(pagination.page - 1) * pagination.limit + 1}
                      </span>{" "}
                      تا{" "}
                      <span className="font-medium">
                        {Math.min(
                          pagination.page * pagination.limit,
                          pagination.total
                        )}
                      </span>{" "}
                      از <span className="font-medium">{pagination.total}</span>{" "}
                      نتیجه
                    </p>
                  </div>
                  <div>
                    <nav
                      className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                      aria-label="Pagination"
                    >
                      <button
                        onClick={() =>
                          setPagination((prev) => ({
                            ...prev,
                            page: Math.max(1, prev.page - 1),
                          }))
                        }
                        disabled={pagination.page === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                      >
                        قبلی
                      </button>
                      {[...Array(pagination.pages)].map((_, index) => {
                        const pageNumber = index + 1;
                        return (
                          <button
                            key={pageNumber}
                            onClick={() =>
                              setPagination((prev) => ({
                                ...prev,
                                page: pageNumber,
                              }))
                            }
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              pagination.page === pageNumber
                                ? "z-10 bg-blue-50 border-blue-500 text-blue-600"
                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            {pageNumber}
                          </button>
                        );
                      })}
                      <button
                        onClick={() =>
                          setPagination((prev) => ({
                            ...prev,
                            page: Math.min(prev.pages, prev.page + 1),
                          }))
                        }
                        disabled={pagination.page === pagination.pages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                      >
                        بعدی
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                ایجاد ورودی جدید پایگاه دانش
              </h3>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    عنوان *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="عنوان ورودی..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">انتخاب دسته‌بندی...</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    برچسب‌ها
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="برچسب‌ها را با کاما جدا کنید..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    محتوا *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="محتوای ورودی..."
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      setForm({
                        title: "",
                        content: "",
                        categoryId: "",
                        tags: "",
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    ایجاد
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedEntry && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                ویرایش ورودی پایگاه دانش
              </h3>
              <form onSubmit={handleEdit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    عنوان *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    دسته‌بندی
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">انتخاب دسته‌بندی...</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    برچسب‌ها
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="برچسب‌ها را با کاما جدا کنید..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    محتوا *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={form.content}
                    onChange={(e) =>
                      setForm({ ...form, content: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedEntry(null);
                      setForm({
                        title: "",
                        content: "",
                        categoryId: "",
                        tags: "",
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    ذخیره
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedEntry && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-medium text-gray-900">
                  {selectedEntry.title}
                </h3>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setSelectedEntry(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">نویسنده:</span>
                    <span className="text-gray-900 mr-2">
                      {selectedEntry.author.firstName}{" "}
                      {selectedEntry.author.lastName}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      دسته‌بندی:
                    </span>
                    <span className="text-gray-900 mr-2">
                      {selectedEntry.category?.name || "بدون دسته‌بندی"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      تعداد امتیاز مثبت:
                    </span>
                    <span className="text-green-600 mr-2 font-medium">
                      {selectedEntry.helpfulCount}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      تعداد مشاهده:
                    </span>
                    <span className="text-blue-600 mr-2 font-medium">
                      {selectedEntry.viewCount}
                    </span>
                  </div>
                </div>

                {selectedEntry.tags.length > 0 && (
                  <div>
                    <span className="font-medium text-gray-700">برچسب‌ها:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedEntry.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <span className="font-medium text-gray-700">محتوا:</span>
                  <div className="mt-2 p-4 bg-gray-50 rounded-md text-gray-900 whitespace-pre-wrap">
                    {selectedEntry.content}
                  </div>
                </div>

                {selectedEntry.sourceTicket && (
                  <div className="border-t pt-4">
                    <span className="font-medium text-gray-700">
                      تیکت منبع:
                    </span>
                    <div className="mt-2 p-3 bg-blue-50 rounded-md">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-blue-900 font-medium">
                            {selectedEntry.sourceTicket.title}
                          </span>
                          <span className="text-blue-700 text-sm block mt-1">
                            شناسه: #{selectedEntry.sourceTicket.id.slice(-8)}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            window.open(
                              `/tickets/${selectedEntry.sourceTicket.id}`,
                              "_blank"
                            )
                          }
                          className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-md transition-colors"
                          title="مشاهده تیکت"
                        >
                          <DocumentTextIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {selectedEntry.ratings && selectedEntry.ratings.length > 0 && (
                  <div className="border-t pt-4">
                    <span className="font-medium text-gray-700">
                      امتیازات اخیر:
                    </span>
                    <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                      {selectedEntry.ratings
                        .slice(0, 5)
                        .map((rating, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-gray-900">
                              {rating.user.firstName} {rating.user.lastName}
                            </span>
                            <span
                              className={`flex items-center ${
                                rating.isHelpful
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {rating.isHelpful ? (
                                <>
                                  <HandThumbUpIcon className="h-4 w-4 ml-1" />
                                  مفید
                                </>
                              ) : (
                                <>
                                  <HandThumbDownIcon className="h-4 w-4 ml-1" />
                                  غیرمفید
                                </>
                              )}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4 border-t mt-6">
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setSelectedEntry(null);
                  }}
                  className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
