"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import SectionHeader from "@/components/SectionHeader";
import TicketTimeline from "@/components/TicketTimeline";
import {
  PaperClipIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  PhotoIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  BookOpenIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

export default function TicketDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id;

  const [ticket, setTicket] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [newMessage, setNewMessage] = React.useState("");
  const [messageAttachments, setMessageAttachments] = React.useState([]);
  const [sendingMessage, setSendingMessage] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [showTimelineModal, setShowTimelineModal] = React.useState(false);
  const [showReferralModal, setShowReferralModal] = React.useState(false);
  const [referralUsers, setReferralUsers] = React.useState(null);
  const [selectedReferralUser, setSelectedReferralUser] = React.useState("");
  const [referralNote, setReferralNote] = React.useState("");
  const [referring, setReferring] = React.useState(false);
  const [showKnowledgeModal, setShowKnowledgeModal] = React.useState(false);
  const [selectedMessage, setSelectedMessage] = React.useState(null);
  const [knowledgeForm, setKnowledgeForm] = React.useState({
    title: "",
    tags: "",
    customContent: "",
  });
  const [addingToKnowledge, setAddingToKnowledge] = React.useState(false);

  React.useEffect(() => {
    if (status === "loading") return;
    if (!session) return router.push("/auth/login");
  }, [status, session, router]);

  React.useEffect(() => {
    if (!session || !ticketId) return;
    loadTicketDetails();
  }, [session, ticketId]);

  async function loadTicketDetails() {
    try {
      const res = await fetch(`/api/tickets/${ticketId}`).then((r) => r.json());
      if (res.ticket) {
        setTicket(res.ticket);
      } else if (res.error) {
        alert(res.error);
        router.push("/tickets");
      }
    } catch (error) {
      console.error("Error loading ticket details:", error);
      alert("خطا در بارگیری اطلاعات تیکت");
      router.push("/tickets");
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!newMessage.trim()) return;

    setSendingMessage(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          body: newMessage,
          isInternal: false,
          attachments: messageAttachments,
        }),
      }).then((r) => r.json());

      if (res.message) {
        setNewMessage("");
        setMessageAttachments([]);
        // Reload ticket details to show new message
        loadTicketDetails();
      } else if (res.error) {
        alert(res.error);
      }
    } catch (error) {
      console.error("Send message error:", error);
      alert("خطا در ارسال پیام");
    } finally {
      setSendingMessage(false);
    }
  }

  // محاسبه آیا بیش از 3 روز از آخرین فعالیت گذشته
  function canCloseTicket() {
    if (ticket.status !== "IN_PROGRESS") return false;
    if (ticket.assignedToUserId !== session.user.id) return false;
    if (ticket.creatorId === session.user.id) return false; // گیرنده باید کسی غیر از ایجادکننده باشد

    const lastActivity = new Date(ticket.lastActivityAt);
    const now = new Date();
    const diffInDays = (now - lastActivity) / (1000 * 60 * 60 * 24);

    return diffInDays >= 3;
  }

  async function changeTicketStatus(newStatus) {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/workflow`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action:
            newStatus === "RESOLVED"
              ? "resolve"
              : newStatus === "ON_HOLD"
              ? "hold"
              : newStatus === "IN_PROGRESS"
              ? "progress"
              : newStatus === "CANCELLED"
              ? "cancel"
              : newStatus === "NEW"
              ? "reopen"
              : newStatus === "CLOSED"
              ? "close"
              : "unknown",
        }),
      }).then((r) => r.json());

      if (res.success || res.ticket) {
        // Reload ticket details to show updated status
        loadTicketDetails();
        // Show success message if available
        if (res.message) {
          console.log("وضعیت تیکت تغییر کرد:", res.message);
        }
      } else if (res.error) {
        alert(res.error);
      }
    } catch (error) {
      console.error("Change status error:", error);
      alert("خطا در تغییر وضعیت تیکت");
    }
  }

  async function handleMessageFileUpload(files) {
    if (!files || files.length === 0) return;

    setUploading(true);
    const uploadedFiles = [];

    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        alert(`فایل ${file.name} بیش از 5MB است`);
        continue;
      }

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        }).then((r) => r.json());

        if (res.url) {
          uploadedFiles.push({
            filename: file.name,
            url: res.url,
            size: file.size,
            contentType: file.type,
          });
        }
      } catch (error) {
        console.error("Upload error:", error);
        alert(`خطا در آپلود ${file.name}`);
      }
    }

    setMessageAttachments((prev) => [...prev, ...uploadedFiles]);
    setUploading(false);
  }

  async function loadReferralUsers() {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/referral-users`).then(
        (r) => r.json()
      );
      if (res.success) {
        setReferralUsers(res);
      } else {
        alert(res.error || "خطا در بارگیری کاربران");
      }
    } catch (error) {
      console.error("Load referral users error:", error);
      alert("خطا در بارگیری کاربران");
    }
  }

  function openKnowledgeModal(message = null) {
    setSelectedMessage(message);
    setKnowledgeForm({
      title: message ? `راه‌حل ${ticket.title}` : `راه‌حل ${ticket.title}`,
      tags: ticket.category?.code || "",
      customContent: message ? "" : ticket.description,
    });
    setShowKnowledgeModal(true);
  }

  async function addToKnowledge() {
    try {
      setAddingToKnowledge(true);

      const response = await fetch(
        `/api/tickets/${ticketId}/add-to-knowledge`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messageId: selectedMessage?.id,
            title: knowledgeForm.title,
            tags: knowledgeForm.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean),
            customContent: knowledgeForm.customContent || undefined,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert(data.message);
        setShowKnowledgeModal(false);
        setSelectedMessage(null);
        setKnowledgeForm({ title: "", tags: "", customContent: "" });
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Error adding to knowledge base:", error);
      alert(error.message || "خطا در اضافه کردن به پایگاه دانش");
    } finally {
      setAddingToKnowledge(false);
    }
  }

  async function referTicket() {
    if (!selectedReferralUser) {
      alert("لطفا کاربر مقصد را انتخاب کنید");
      return;
    }

    setReferring(true);
    try {
      const res = await fetch(`/api/tickets/${ticketId}/refer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedToUserId: selectedReferralUser,
          note: referralNote,
        }),
      }).then((r) => r.json());

      if (res.success) {
        alert(res.message);
        setShowReferralModal(false);
        setSelectedReferralUser("");
        setReferralNote("");
        // Reload ticket details
        loadTicketDetails();
      } else {
        alert(res.error || "خطا در ارجاع تیکت");
      }
    } catch (error) {
      console.error("Refer ticket error:", error);
      alert("خطا در ارجاع تیکت");
    } finally {
      setReferring(false);
    }
  }

  async function reclaimTicket() {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/reclaim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      }).then((r) => r.json());

      if (res.success) {
        alert(res.message);
        // Reload ticket details
        loadTicketDetails();
      } else {
        alert(res.error || "خطا در بازپس‌گیری تیکت");
      }
    } catch (error) {
      console.error("Reclaim ticket error:", error);
      alert("خطا در بازپس‌گیری تیکت");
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
        return <ClockIcon className="h-4 w-4 text-blue-500" />;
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
      case "REFERRAL":
        return <ArrowLeftIcon className="h-4 w-4 text-indigo-600" />;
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

  if (status === "loading" || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <ClockIcon className="h-8 w-8 mx-auto text-gray-400 animate-spin mb-4" />
            <p className="text-gray-500">در حال بارگیری...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!session || !ticket) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <SectionHeader
          title={`📋 ${ticket.title}`}
          subtitle="جزئیات و مدیریت تیکت"
          icon={ChatBubbleLeftRightIcon}
          actions={
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                <span className="text-xs">شناسه:</span>
                <span className="font-mono font-bold">#{ticket.id}</span>
              </div>
              <button
                onClick={() => router.push("/tickets")}
                className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-4 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                بازگشت به لیست
              </button>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Info */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold text-gray-900">
                  📋 اطلاعات تیکت
                </h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">وضعیت:</span>
                    <div className="flex items-center gap-1 mt-1">
                      {getStatusIcon(ticket.status)}
                      <span>{getStatusText(ticket.status)}</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">اولویت:</span>
                    <div className="flex items-center gap-1 mt-1">
                      {getPriorityIcon(ticket.priority)}
                      <span>{getPriorityText(ticket.priority)}</span>
                    </div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">دسته:</span>
                    <p className="mt-1">
                      {ticket.category?.name || "بدون دسته"}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      شروع‌کننده:
                    </span>
                    <p className="mt-1">
                      {ticket.creator?.firstName} {ticket.creator?.lastName}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">
                      دریافت‌کننده:
                    </span>
                    <p className="mt-1">
                      {ticket.assignedToUser?.firstName}{" "}
                      {ticket.assignedToUser?.lastName}
                    </p>
                  </div>
                  {ticket.personnelCode && (
                    <div>
                      <span className="font-medium text-gray-700">
                        کد پرسنلی:
                      </span>
                      <p className="mt-1">{ticket.personnelCode}</p>
                    </div>
                  )}
                  {ticket.regionCode && (
                    <div>
                      <span className="font-medium text-gray-700">
                        کد سازمان:
                      </span>
                      <p className="mt-1">{ticket.regionCode}</p>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-700">
                      تاریخ ایجاد:
                    </span>
                    <p className="mt-1">
                      {new Date(ticket.createdAt).toLocaleString("fa-IR")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold text-gray-900">
                  📝 شرح مشکل
                </h2>
              </div>
              <div className="p-6">
                <p className="text-gray-700 leading-relaxed">
                  {ticket.description}
                </p>
              </div>
            </div>

            {/* Attachments */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <h2 className="text-lg font-semibold text-gray-900">
                    📎 فایل‌های پیوست
                  </h2>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {ticket.attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="border rounded-lg p-3 hover:shadow-md transition-shadow"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.url}
                          alt={att.filename}
                          className="w-full h-32 object-cover rounded mb-2"
                        />
                        <p className="text-sm text-gray-600 truncate mb-2">
                          {att.filename}
                        </p>
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          مشاهده کامل
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="card">
              <div className="card-header">
                <h2 className="text-lg font-semibold text-gray-900">
                  💬 پیام‌ها و گفتگو
                </h2>
              </div>
              <div className="p-6">
                {ticket.messages && ticket.messages.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto mb-6">
                    {ticket.messages.map((message) => {
                      // تشخیص نوع فرستنده پیام
                      const isCreator = message.user.id === ticket.creatorId;
                      const isAssigned =
                        message.user.id === ticket.assignedToUserId;

                      let messageStyle = "";
                      if (message.isInternal) {
                        messageStyle =
                          "bg-yellow-50 border-l-4 border-yellow-400";
                      } else if (isCreator) {
                        messageStyle =
                          "bg-green-50 border-l-4 border-green-400";
                      } else if (isAssigned) {
                        messageStyle = "bg-blue-50 border-l-4 border-blue-400";
                      } else {
                        messageStyle = "bg-gray-50 border-l-4 border-gray-400";
                      }

                      return (
                        <div
                          key={message.id}
                          className={`p-4 rounded-lg ${messageStyle}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">
                                {message.user.firstName} {message.user.lastName}
                              </span>
                              {isCreator && (
                                <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded">
                                  شروع‌کننده
                                </span>
                              )}
                              {isAssigned && !isCreator && (
                                <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                                  دریافت‌کننده
                                </span>
                              )}
                              {message.isInternal && (
                                <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded">
                                  داخلی
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {/* Add to Knowledge Base button */}
                              {session?.user?.permissions?.some(
                                (p) =>
                                  p.resource === "knowledge_base" &&
                                  p.action === "write"
                              ) &&
                                !message.isInternal &&
                                !message.knowledgeEntries?.length && (
                                  <button
                                    onClick={() => openKnowledgeModal(message)}
                                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors"
                                    title="اضافه به پایگاه دانش"
                                  >
                                    <BookOpenIcon className="h-3 w-3" />
                                    پایگاه دانش
                                  </button>
                                )}

                              {/* نمایش اطلاعات پایگاه دانش اگر قبلاً اضافه شده */}
                              {message.knowledgeEntries?.length > 0 && (
                                <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                                  <CheckCircleIcon className="h-3 w-3" />
                                  <span>در پایگاه دانش موجود</span>
                                  <button
                                    onClick={() =>
                                      window.open(
                                        `/knowledge-base/${message.knowledgeEntries[0].id}`,
                                        "_blank"
                                      )
                                    }
                                    className="underline hover:text-green-800"
                                  >
                                    مشاهده
                                  </button>
                                </div>
                              )}
                              <span className="text-sm text-gray-500">
                                {new Date(message.createdAt).toLocaleString(
                                  "fa-IR"
                                )}
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-700 leading-relaxed">
                            {message.body}
                          </p>

                          {message.attachments &&
                            message.attachments.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {message.attachments.map((att, idx) => (
                                  <a
                                    key={idx}
                                    href={att.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 bg-white px-2 py-1 rounded border"
                                  >
                                    <PaperClipIcon className="h-3 w-3" />
                                    {att.filename}
                                  </a>
                                ))}
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p>هنوز پیامی ارسال نشده است</p>
                  </div>
                )}

                {/* Send Message Form */}
                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="h-5 w-5 text-blue-600" />
                    ارسال پیام جدید
                  </h4>
                  <div className="space-y-4">
                    <textarea
                      className="input w-full"
                      rows={4}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="پیام خود را بنویسید..."
                    />

                    {/* Message File Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        📎 پیوست تصاویر (اختیاری)
                      </label>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) =>
                          handleMessageFileUpload(Array.from(e.target.files))
                        }
                        className="input w-full"
                        disabled={uploading}
                      />
                      {uploading && (
                        <p className="text-sm text-blue-600 mt-1">
                          در حال آپلود...
                        </p>
                      )}
                      {messageAttachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {messageAttachments.map((att, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 bg-gray-100 rounded-lg p-2"
                            >
                              <PhotoIcon className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{att.filename}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMessageAttachments((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="text-red-500 hover:text-red-700 ml-1"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={sendMessage}
                        disabled={!newMessage.trim() || sendingMessage}
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-3"
                      >
                        <div className="p-1 bg-white bg-opacity-20 rounded-full">
                          {sendingMessage ? (
                            <ClockIcon className="h-5 w-5 animate-spin" />
                          ) : (
                            <ChatBubbleLeftRightIcon className="h-5 w-5" />
                          )}
                        </div>
                        {sendingMessage ? "در حال ارسال..." : "📤 ارسال پیام"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Actions */}
            {session && (
              <div className="card">
                <div className="card-header">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    ⚡ عملیات تیکت
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      {getStatusText(ticket.status)}
                    </span>
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {/* نمایش پیام مناسب برای تیکت‌های RESOLVED، CLOSED و CANCELLED */}
                    {(ticket.status === "RESOLVED" ||
                      ticket.status === "CLOSED") && (
                      <div className="text-center py-8">
                        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                          <CheckCircleIcon className="h-8 w-8 text-green-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {ticket.status === "RESOLVED"
                            ? "این تیکت حل شده است"
                            : "این تیکت بسته شده است"}
                        </h3>
                        <p className="text-gray-500">
                          {ticket.status === "RESOLVED"
                            ? "این تیکت حل شده و نیاز به عملیات دیگری ندارد"
                            : "این تیکت بسته شده است"}
                        </p>
                      </div>
                    )}

                    {/* نمایش پیام برای تیکت‌های CANCELLED که دریافت‌کننده آنها کاربر جاری است */}
                    {ticket.status === "CANCELLED" &&
                      ticket.assignedToUserId === session.user.id &&
                      ticket.creatorId !== session.user.id && (
                        <div className="text-center py-8">
                          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                            <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">
                            این تیکت لغو شده است
                          </h3>
                          <p className="text-gray-500">
                            این تیکت توسط ایجادکننده لغو شده و فقط ایجادکننده
                            می‌تواند آن را دوباره بازگشایی کند
                          </p>
                        </div>
                      )}

                    {/* عملیات‌های معمول برای سایر وضعیت‌ها */}
                    {ticket.status !== "RESOLVED" &&
                      ticket.status !== "CLOSED" && (
                        <>
                          {/* دکمه RESOLVED برای شروع‌کننده - فقط برای تیکت‌های IN_PROGRESS */}
                          {ticket.creatorId === session.user.id &&
                            ticket.status === "IN_PROGRESS" && (
                              <button
                                onClick={() => changeTicketStatus("RESOLVED")}
                                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <CheckCircleIcon className="h-5 w-5" />
                                </div>
                                ✅ تایید حل شدن مشکل
                              </button>
                            )}

                          {/* دکمه CANCEL برای ایجادکننده - فقط برای تیکت‌های OPEN */}
                          {ticket.creatorId === session.user.id &&
                            ticket.status === "OPEN" && (
                              <button
                                onClick={() => changeTicketStatus("CANCELLED")}
                                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ExclamationTriangleIcon className="h-5 w-5" />
                                </div>
                                ❌ لغو تیکت
                              </button>
                            )}

                          {/* دکمه REOPEN برای ایجادکننده - فقط برای تیکت‌های CANCELLED */}
                          {ticket.creatorId === session.user.id &&
                            ticket.status === "CANCELLED" && (
                              <button
                                onClick={() => changeTicketStatus("NEW")}
                                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ArrowPathIcon className="h-5 w-5" />
                                </div>
                                🔄 بازگشایی تیکت
                              </button>
                            )}

                          {/* دکمه ON_HOLD برای دریافت‌کننده (به جز شروع‌کننده) */}
                          {ticket.assignedToUserId === session.user.id &&
                            ticket.creatorId !== session.user.id &&
                            ticket.status !== "ON_HOLD" &&
                            ticket.status !== "CLOSED" &&
                            ticket.status !== "RESOLVED" &&
                            ticket.status !== "CANCELLED" && (
                              <button
                                onClick={() => changeTicketStatus("ON_HOLD")}
                                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ClockIcon className="h-5 w-5" />
                                </div>
                                ⏳ در انتظار قرار دادن
                              </button>
                            )}

                          {/* دکمه برگشت از ON_HOLD برای دریافت‌کننده (به جز شروع‌کننده) */}
                          {ticket.assignedToUserId === session.user.id &&
                            ticket.creatorId !== session.user.id &&
                            ticket.status === "ON_HOLD" && (
                              <button
                                onClick={() =>
                                  changeTicketStatus("IN_PROGRESS")
                                }
                                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ArrowLeftIcon className="h-5 w-5" />
                                </div>
                                🔄 ادامه پردازش
                              </button>
                            )}

                          {/* دکمه بستن تیکت بعد از 3 روز بدون فعالیت */}
                          {canCloseTicket() && (
                            <button
                              onClick={() => changeTicketStatus("CLOSED")}
                              className="w-full bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                            >
                              <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                <CheckCircleIcon className="h-5 w-5" />
                              </div>
                              🔒 بستن تیکت (بعد از 3 روز)
                            </button>
                          )}

                          {/* دکمه ارجاع تیکت برای دریافت‌کننده فعلی */}
                          {ticket.assignedToUserId === session.user.id &&
                            ["OPEN", "IN_PROGRESS", "REFERRAL"].includes(
                              ticket.status
                            ) && (
                              <button
                                onClick={() => {
                                  setShowReferralModal(true);
                                  loadReferralUsers();
                                }}
                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ArrowLeftIcon className="h-5 w-5" />
                                </div>
                                📮 ارجاع تیکت
                              </button>
                            )}

                          {/* دکمه بازپس‌گیری تیکت برای ارجاع‌دهنده */}
                          {ticket.referredByUserId === session.user.id &&
                            ticket.status === "REFERRAL" && (
                              <button
                                onClick={reclaimTicket}
                                className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white px-4 py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center justify-center gap-3"
                              >
                                <div className="p-1 bg-white bg-opacity-20 rounded-full">
                                  <ArrowLeftIcon className="h-5 w-5 rotate-180" />
                                </div>
                                🔄 بازپس‌گیری تیکت
                              </button>
                            )}
                        </>
                      )}

                    {/* پیام راهنما برای تیکت‌های RESOLVED و CLOSED */}
                    {(ticket.status === "RESOLVED" ||
                      ticket.status === "CLOSED") && (
                      <div className="text-center py-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                          <CheckCircleIcon className="w-8 h-8 text-green-500" />
                        </div>
                        <p className="text-gray-500 text-sm">
                          {ticket.status === "RESOLVED"
                            ? "این تیکت حل شده و نیاز به عملیات دیگری ندارد"
                            : "این تیکت بسته شده است"}
                        </p>
                        <p className="text-gray-400 text-xs mt-1">
                          وضعیت نهایی
                        </p>
                      </div>
                    )}

                    {/* پیام راهنما برای سایر حالات */}
                    {!(
                      (ticket.creatorId === session.user.id &&
                        (ticket.status === "IN_PROGRESS" ||
                          ticket.status === "OPEN")) ||
                      (ticket.assignedToUserId === session.user.id &&
                        ticket.creatorId !== session.user.id &&
                        ticket.status !== "CLOSED" &&
                        ticket.status !== "RESOLVED") ||
                      (ticket.referredByUserId === session.user.id &&
                        ticket.status === "REFERRAL")
                    ) &&
                      ticket.status !== "RESOLVED" &&
                      ticket.status !== "CLOSED" && (
                        <div className="text-center py-8">
                          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                            <svg
                              className="w-8 h-8 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </div>
                          <p className="text-gray-500 text-sm">
                            در حال حاضر عملیاتی برای شما در دسترس نیست
                          </p>
                          <p className="text-gray-400 text-xs mt-1">
                            بر اساس وضعیت فعلی تیکت
                          </p>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            )}

            {/* Workflow Timeline */}
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  📊 تاریخچه و گردش کار
                </h2>
                <button
                  onClick={() => setShowTimelineModal(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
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
                      strokeWidth="2"
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                  مشاهده کامل
                </button>
              </div>
              <div className="p-6">
                {/* Timeline Summary */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(ticket.status)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {getStatusText(ticket.status)}
                        </p>
                        <p className="text-sm text-gray-500">وضعیت فعلی</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(ticket.lastActivityAt).toLocaleDateString(
                          "fa-IR"
                        )}
                      </p>
                      <p className="text-xs text-gray-500">آخرین فعالیت</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <div className="text-sm font-semibold text-blue-900">
                        {Math.floor(
                          (new Date() - new Date(ticket.createdAt)) /
                            (1000 * 60 * 60 * 24)
                        )}
                      </div>
                      <div className="text-xs text-blue-600">روز از ایجاد</div>
                    </div>
                    <div className="p-2 bg-green-50 rounded-lg">
                      <div className="text-sm font-semibold text-green-900">
                        {ticket.messages?.length || 0}
                      </div>
                      <div className="text-xs text-green-600">پیام</div>
                    </div>
                    <div className="p-2 bg-purple-50 rounded-lg">
                      <div className="text-sm font-semibold text-purple-900">
                        {ticket.attachments?.length || 0}
                      </div>
                      <div className="text-xs text-purple-600">پیوست</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Modal */}
        {showTimelineModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold flex items-center gap-3">
                      📊 تاریخچه کامل گردش کار
                    </h3>
                    <p className="text-blue-100 mt-1 text-lg">{ticket.title}</p>
                  </div>
                  <button
                    onClick={() => setShowTimelineModal(false)}
                    className="text-white hover:text-blue-200 p-2 rounded-lg hover:bg-blue-600 transition-all duration-200"
                  >
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div
                className="p-6 overflow-y-auto"
                style={{ maxHeight: "calc(90vh - 180px)" }}
              >
                <TicketTimeline ticket={ticket} />
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
                <div className="text-sm text-gray-600">
                  📅 ایجاد شده در:{" "}
                  {new Date(ticket.createdAt).toLocaleDateString("fa-IR")}
                </div>
                <button
                  onClick={() => setShowTimelineModal(false)}
                  className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white px-6 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2"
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
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  بستن
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Referral Modal */}
        {showReferralModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
            <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold flex items-center gap-3">
                      📮 ارجاع تیکت
                    </h3>
                    <p className="text-indigo-100 mt-1 text-lg">
                      {ticket.title}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowReferralModal(false)}
                    className="text-white hover:text-indigo-200 p-2 rounded-lg hover:bg-indigo-600 transition-all duration-200"
                  >
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div
                className="p-6 overflow-y-auto"
                style={{ maxHeight: "calc(90vh - 180px)" }}
              >
                {referralUsers ? (
                  <div className="space-y-6">
                    {/* Current User Info */}
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h4 className="font-bold text-blue-900 mb-2">
                        👤 شما (ارجاع‌دهنده)
                      </h4>
                      <p className="text-blue-700">
                        {referralUsers.currentUser.firstName}{" "}
                        {referralUsers.currentUser.lastName}
                      </p>
                      <p className="text-sm text-blue-600">
                        {referralUsers.currentUser.organizationName} -{" "}
                        {referralUsers.currentUser.levelName}
                      </p>
                    </div>

                    {/* Select User */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        انتخاب کاربر مقصد
                      </label>
                      <select
                        value={selectedReferralUser}
                        onChange={(e) =>
                          setSelectedReferralUser(e.target.value)
                        }
                        className="input w-full"
                      >
                        <option value="">انتخاب کنید...</option>
                        {Object.values(referralUsers.usersWithRoles).map(
                          (group) =>
                            group.users.map((user) => (
                              <option key={user.id} value={user.id}>
                                {user.firstName} {user.lastName} -{" "}
                                {user.organizationName} ({group.role.name})
                              </option>
                            ))
                        )}
                      </select>
                    </div>

                    {/* Note */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        یادداشت ارجاع (اختیاری)
                      </label>
                      <textarea
                        value={referralNote}
                        onChange={(e) => setReferralNote(e.target.value)}
                        className="input w-full"
                        rows={3}
                        placeholder="دلیل ارجاع یا توضیحات اضافی..."
                      />
                    </div>

                    {/* Available Users by Role */}
                    <div>
                      <h4 className="font-bold text-gray-900 mb-3">
                        👥 کاربران قابل ارجاع
                      </h4>
                      <div className="space-y-4">
                        {Object.entries(referralUsers.rolesByLevel).map(
                          ([levelName, roles]) => (
                            <div
                              key={levelName}
                              className="border border-gray-200 rounded-lg p-4"
                            >
                              <h5 className="font-semibold text-gray-800 mb-2">
                                🏢 {levelName}
                              </h5>
                              <div className="space-y-2">
                                {roles.map((role) => (
                                  <div key={role.id} className="ml-4">
                                    <h6 className="font-medium text-gray-700">
                                      📋 {role.name}
                                    </h6>
                                    {referralUsers.usersWithRoles[role.id] ? (
                                      <div className="ml-4 space-y-1">
                                        {referralUsers.usersWithRoles[
                                          role.id
                                        ].users.map((user) => (
                                          <div
                                            key={user.id}
                                            className={`text-sm p-2 rounded cursor-pointer transition-colors ${
                                              selectedReferralUser === user.id
                                                ? "bg-indigo-100 text-indigo-800"
                                                : "text-gray-600 hover:bg-gray-50"
                                            }`}
                                            onClick={() =>
                                              setSelectedReferralUser(user.id)
                                            }
                                          >
                                            👤 {user.firstName} {user.lastName}{" "}
                                            - {user.organizationName}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="ml-4 text-sm text-gray-500">
                                        کاربری یافت نشد
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                    <p className="text-gray-500">در حال بارگیری کاربران...</p>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
                <button
                  onClick={() => setShowReferralModal(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200"
                >
                  لغو
                </button>
                <button
                  onClick={referTicket}
                  disabled={!selectedReferralUser || referring}
                  className="bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white px-6 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {referring ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      در حال ارجاع...
                    </>
                  ) : (
                    <>📮 ارجاع تیکت</>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add to Knowledge Base Modal */}
        {showKnowledgeModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpenIcon className="h-5 w-5 text-blue-600" />
                  اضافه کردن به پایگاه دانش
                </h3>

                <div className="space-y-4">
                  {selectedMessage && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-2">
                        پیام انتخاب شده:
                      </h4>
                      <p className="text-sm text-gray-700 bg-white p-3 rounded border">
                        {selectedMessage.body.substring(0, 200)}
                        {selectedMessage.body.length > 200 && "..."}
                      </p>
                      <div className="text-xs text-gray-500 mt-2">
                        نویسنده: {selectedMessage.user.firstName}{" "}
                        {selectedMessage.user.lastName}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      عنوان ورودی *
                    </label>
                    <input
                      type="text"
                      value={knowledgeForm.title}
                      onChange={(e) =>
                        setKnowledgeForm({
                          ...knowledgeForm,
                          title: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="عنوان برای ورودی پایگاه دانش..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      برچسب‌ها
                    </label>
                    <input
                      type="text"
                      value={knowledgeForm.tags}
                      onChange={(e) =>
                        setKnowledgeForm({
                          ...knowledgeForm,
                          tags: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="برچسب‌ها را با کاما جدا کنید..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      مثال: راه‌حل، فناوری، نرم‌افزار
                    </p>
                  </div>

                  {!selectedMessage && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        محتوای سفارشی
                      </label>
                      <textarea
                        rows={4}
                        value={knowledgeForm.customContent}
                        onChange={(e) =>
                          setKnowledgeForm({
                            ...knowledgeForm,
                            customContent: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="در صورت عدم انتخاب پیام خاص، محتوای راه‌حل را اینجا بنویسید..."
                      />
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      📝 این ورودی پس از ایجاد، در انتظار تایید مدیر سیستم خواهد
                      بود.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                  <button
                    onClick={() => {
                      setShowKnowledgeModal(false);
                      setSelectedMessage(null);
                      setKnowledgeForm({
                        title: "",
                        tags: "",
                        customContent: "",
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    disabled={addingToKnowledge}
                  >
                    انصراف
                  </button>
                  <button
                    onClick={addToKnowledge}
                    disabled={addingToKnowledge || !knowledgeForm.title.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {addingToKnowledge ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        در حال اضافه کردن...
                      </>
                    ) : (
                      <>
                        <PlusIcon className="h-4 w-4" />
                        اضافه به پایگاه دانش
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
