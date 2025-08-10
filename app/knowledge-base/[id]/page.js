"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  TagIcon,
  UserIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";

export default function KnowledgeBaseEntryPage() {
  const { id } = useParams();
  const router = useRouter();
  const [entry, setEntry] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [userRating, setUserRating] = React.useState(null);
  const [ratingLoading, setRatingLoading] = React.useState(false);

  React.useEffect(() => {
    fetchEntry();
  }, [id]);

  const fetchEntry = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/knowledge-base/${id}`);

      if (!res.ok) {
        const errorData = await res.text();
        console.error("API Error:", res.status, errorData);
        throw new Error(`خطا در دریافت داده - ${res.status}`);
      }

      const data = await res.json();
      console.log("Fetched data:", data);
      setEntry(data.entry);
      setUserRating(data.userRating || null);
    } catch (error) {
      console.error("Error fetching entry:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRating = async (isHelpful) => {
    if (ratingLoading) return;

    setRatingLoading(true);
    try {
      const res = await fetch("/api/knowledge-base/suggestions/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entryId: id,
          isHelpful,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setEntry((prev) => ({
          ...prev,
          helpfulCount: data.entry.helpfulCount,
          totalRatings: data.entry.totalRatings,
          helpfulPercentage: data.entry.helpfulPercentage,
        }));
        setUserRating(isHelpful);

        if (isHelpful) {
          alert("✅ متشکریم! امتیاز شما ثبت شد.");
        } else {
          alert("📝 متشکریم از بازخورد شما.");
        }
      }
    } catch (error) {
      console.error("Error rating entry:", error);
      alert("خطا در ثبت امتیاز");
    } finally {
      setRatingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="text-red-500 text-4xl mb-4">❌</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">خطا</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => {
                if (window.history.length > 1) {
                  router.back();
                } else {
                  router.push("/tickets");
                }
              }}
              className="btn btn-secondary"
            >
              بازگشت
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-4xl mb-4">📄</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            ورودی یافت نشد
          </h2>
          <p className="text-gray-600 mb-4">
            ورودی مورد نظر در پایگاه دانش یافت نشد
          </p>
          <button
            onClick={() => {
              if (window.history.length > 1) {
                router.back();
              } else {
                router.push("/tickets");
              }
            }}
            className="btn btn-secondary"
          >
            بازگشت
          </button>
        </div>
      </div>
    );
  }

  const helpfulPercentage =
    entry.totalRatings > 0
      ? Math.round((entry.helpfulCount / entry.totalRatings) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => {
                if (window.history.length > 1) {
                  router.back();
                } else {
                  router.push("/tickets");
                }
              }}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              بازگشت
            </button>
            <h1 className="text-lg font-semibold text-gray-900">پایگاه دانش</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Entry Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900 flex-1">
                {entry.title}
              </h1>
              <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full">
                <HandThumbUpIcon className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  {helpfulPercentage}% مفید
                </span>
                <span className="text-xs text-blue-600">
                  ({entry.totalRatings} امتیاز)
                </span>
              </div>
            </div>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <UserIcon className="h-4 w-4" />
                <span>
                  نویسنده: {entry.author.firstName} {entry.author.lastName}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <CalendarDaysIcon className="h-4 w-4" />
                <span>
                  تاریخ ایجاد:{" "}
                  {new Date(entry.createdAt).toLocaleDateString("fa-IR")}
                </span>
              </div>

              {entry.category && (
                <div className="flex items-center gap-1">
                  <TagIcon className="h-4 w-4" />
                  <span>دسته‌بندی: {entry.category.name}</span>
                </div>
              )}

              <div className="flex items-center gap-1">
                <span>مشاهده: {entry.viewCount} بار</span>
              </div>
            </div>

            {/* Tags */}
            {entry.tags && entry.tags.length > 0 && (
              <div className="mt-4">
                <div className="flex flex-wrap gap-2">
                  {entry.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-gray-100 text-gray-700 px-2 py-1 rounded-md text-xs"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Entry Content */}
          <div className="p-6">
            <div className="prose prose-gray max-w-none">
              <div
                className="whitespace-pre-wrap text-gray-700 leading-relaxed"
                style={{
                  fontFamily: "Shabnam, Samim, Tahoma, Arial, sans-serif",
                }}
              >
                {entry.content}
              </div>
            </div>
          </div>

          {/* Rating Section */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                این پاسخ برای شما مفید بود؟
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                بازخورد شما به بهبود کیفیت پایگاه دانش کمک می‌کند
              </p>

              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => handleRating(true)}
                  disabled={ratingLoading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    userRating === true
                      ? "bg-green-100 text-green-700 border-2 border-green-200"
                      : "bg-white text-gray-700 border-2 border-gray-200 hover:bg-green-50 hover:border-green-200"
                  } ${ratingLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <HandThumbUpIcon className="h-5 w-5" />
                  بله، مفید بود
                  {userRating === true && (
                    <span className="text-green-600">✓</span>
                  )}
                </button>

                <button
                  onClick={() => handleRating(false)}
                  disabled={ratingLoading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
                    userRating === false
                      ? "bg-red-100 text-red-700 border-2 border-red-200"
                      : "bg-white text-gray-700 border-2 border-gray-200 hover:bg-red-50 hover:border-red-200"
                  } ${ratingLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <HandThumbDownIcon className="h-5 w-5" />
                  خیر، مفید نبود
                  {userRating === false && (
                    <span className="text-red-600">✓</span>
                  )}
                </button>
              </div>

              {ratingLoading && (
                <div className="mt-3 text-sm text-gray-600">
                  در حال ثبت امتیاز...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
