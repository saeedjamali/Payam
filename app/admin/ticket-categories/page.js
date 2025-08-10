"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import Modal from "@/components/Modal";
import {
  FolderIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

export default function TicketCategoriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [categories, setCategories] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState(null);
  const [form, setForm] = React.useState({
    name: "",
    code: "",
    parentId: "",
    description: "",
  });

  React.useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");

    // Check if user is admin or has system_settings permission
    const isAdmin = session.user.roles?.some((r) => r.code === "system_admin");
    const hasSystemSettings = session.user.permissions?.some(
      (p) =>
        p.resource === "system_settings" &&
        ["read", "write", "edit"].includes(p.action)
    );

    if (!isAdmin && !hasSystemSettings) {
      return router.push("/dashboard");
    }
  }, [session, status, router]);

  React.useEffect(() => {
    if (status === "loading" || !session) return;
    loadCategories();
  }, [status, session]);

  async function loadCategories() {
    try {
      const res = await fetch("/api/tickets/categories").then((r) => r.json());
      setCategories(res.categories || []);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const url = editingCategory
        ? `/api/tickets/categories/${editingCategory.id}`
        : "/api/tickets/categories";
      const method = editingCategory ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then((r) => r.json());

      if (res.category) {
        await loadCategories();
        setShowModal(false);
        setEditingCategory(null);
        setForm({ name: "", code: "", parentId: "", description: "" });
      } else if (res.error) {
        alert(res.error);
      }
    } catch (error) {
      console.error("Error saving category:", error);
      alert("خطا در ذخیره دسته‌بندی");
    }
  }

  async function handleDelete(category) {
    if (!confirm(`آیا از حذف دسته‌بندی "${category.name}" اطمینان دارید؟`)) {
      return;
    }

    try {
      const res = await fetch(`/api/tickets/categories/${category.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        await loadCategories();
      } else {
        const error = await res.json();
        alert(error.error || "خطا در حذف دسته‌بندی");
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("خطا در حذف دسته‌بندی");
    }
  }

  function openEditModal(category = null) {
    setEditingCategory(category);
    if (category) {
      setForm({
        name: category.name,
        code: category.code || "",
        parentId: category.parentId || "",
        description: category.description || "",
      });
    } else {
      setForm({ name: "", code: "", parentId: "", description: "" });
    }
    setShowModal(true);
  }

  function renderCategoryTree(categories, level = 0) {
    return categories
      .filter((cat) => !cat.parentId)
      .map((category) => (
        <div key={category.id}>
          {renderCategoryItem(category, level)}
          {category.children && category.children.length > 0 && (
            <div className="mr-6">
              {renderCategoryTreeRecursive(category.children, level + 1)}
            </div>
          )}
        </div>
      ));
  }

  function renderCategoryTreeRecursive(categories, level = 0) {
    return categories.map((category) => (
      <div key={category.id}>
        {renderCategoryItem(category, level)}
        {category.children && category.children.length > 0 && (
          <div className="mr-6">
            {renderCategoryTreeRecursive(category.children, level + 1)}
          </div>
        )}
      </div>
    ));
  }

  function renderCategoryItem(category, level) {
    return (
      <div
        key={category.id}
        className={`flex items-center justify-between p-3 border rounded-lg mb-2 ${
          level > 0 ? "bg-gray-50 border-gray-200" : "bg-white border-gray-300"
        }`}
        style={{ marginRight: `${level * 20}px` }}
      >
        <div className="flex items-center gap-3">
          <FolderIcon className="h-5 w-5 text-blue-500" />
          <div>
            <h3 className="font-medium text-gray-900">{category.name}</h3>
            {category.code && (
              <p className="text-sm text-gray-500">کد: {category.code}</p>
            )}
            {category.description && (
              <p className="text-sm text-gray-600">{category.description}</p>
            )}
            <div className="flex gap-4 mt-1 text-xs text-gray-500">
              <span>تیکت‌ها: {category._count?.tickets || 0}</span>
              <span>مطالب: {category._count?.knowledgeEntries || 0}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(category)}
            className="p-1 text-blue-600 hover:text-blue-800"
            title="ویرایش"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(category)}
            className="p-1 text-red-600 hover:text-red-800"
            title="حذف"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  function getParentOptions() {
    const options = [];

    function addOptions(cats, prefix = "") {
      cats.forEach((cat) => {
        if (!editingCategory || cat.id !== editingCategory.id) {
          options.push({
            value: cat.id,
            label: `${prefix}${cat.name}`,
          });
          if (cat.children && cat.children.length > 0) {
            addOptions(cat.children, `${prefix}${cat.name} > `);
          }
        }
      });
    }

    addOptions(categories.filter((c) => !c.parentId));
    return options;
  }

  if (status === "loading" || !session) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="card">
          <SectionHeader
            title="مدیریت دسته‌بندی خطاها"
            actions={
              <button
                onClick={() => openEditModal()}
                className="btn-primary flex items-center gap-2"
              >
                <PlusIcon className="h-4 w-4" />
                دسته‌بندی جدید
              </button>
            }
          />

          <div className="space-y-4">
            {categories.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FolderIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>هنوز دسته‌بندی تعریف نشده است</p>
              </div>
            ) : (
              renderCategoryTree(categories)
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingCategory(null);
        }}
        title={editingCategory ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              نام دسته‌بندی *
            </label>
            <input
              type="text"
              className="input w-full"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              کد یکتا
            </label>
            <input
              type="text"
              className="input w-full"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="مثال: network_issues"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              دسته والد
            </label>
            <select
              className="input w-full"
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
            >
              <option value="">بدون والد (دسته اصلی)</option>
              {getParentOptions().map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              توضیحات
            </label>
            <textarea
              className="input w-full"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="توضیحات اختیاری درباره این دسته‌بندی"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="btn-secondary"
            >
              انصراف
            </button>
            <button type="submit" className="btn-primary">
              {editingCategory ? "به‌روزرسانی" : "ایجاد"}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
