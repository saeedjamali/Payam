"use client";

import React, { useState } from "react";
import {
  CheckCircleIcon,
  ClockIcon,
  EyeIcon,
  PlayIcon,
  PauseIcon,
  XCircleIcon,
  ArrowPathIcon,
  UserIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  ListBulletIcon,
} from "@heroicons/react/24/outline";
import {
  CheckCircleIcon as CheckCircleIconSolid,
  ClockIcon as ClockIconSolid,
  EyeIcon as EyeIconSolid,
  PlayIcon as PlayIconSolid,
  PauseIcon as PauseIconSolid,
  XCircleIcon as XCircleIconSolid,
  ArrowPathIcon as ArrowPathIconSolid,
} from "@heroicons/react/24/solid";

const TicketTimeline = ({ ticket }) => {
  const [viewMode, setViewMode] = useState("timeline"); // 'timeline' or 'diagram'

  // ایجاد timeline events از اطلاعات تیکت
  const createTimelineEvents = () => {
    const events = [];

    // 1. ایجاد تیکت
    events.push({
      id: "created",
      type: "NEW",
      title: "تیکت ایجاد شد",
      description: `توسط ${
        ticket.creator?.firstName && ticket.creator?.lastName
          ? `${ticket.creator.firstName} ${ticket.creator.lastName}`
          : ticket.creator?.fullName || ticket.creator?.username
      }`,
      timestamp: ticket.createdAt,
      user: ticket.creator,
      status: "completed",
      icon: CalendarDaysIcon,
      iconSolid: CalendarDaysIcon,
      color: "blue",
    });

    // 2. باز شدن تیکت
    if (ticket.openedAt && ticket.openedByUser) {
      events.push({
        id: "opened",
        type: "OPEN",
        title: "تیکت باز شد",
        description: `توسط ${
          ticket.openedByUser?.firstName && ticket.openedByUser?.lastName
            ? `${ticket.openedByUser.firstName} ${ticket.openedByUser.lastName}`
            : ticket.openedByUser?.fullName || ticket.openedByUser?.username
        }`,
        timestamp: ticket.openedAt,
        user: ticket.openedByUser,
        status: "completed",
        icon: EyeIcon,
        iconSolid: EyeIconSolid,
        color: "indigo",
      });
    }

    // 3. شروع کار (اولین پیام)
    if (ticket.messages && ticket.messages.length > 0) {
      const firstMessage = ticket.messages[0];
      if (ticket.status !== "NEW" && ticket.status !== "OPEN") {
        events.push({
          id: "in_progress",
          type: "IN_PROGRESS",
          title: "کار شروع شد",
          description: `اولین پاسخ توسط ${
            firstMessage.user?.firstName && firstMessage.user?.lastName
              ? `${firstMessage.user.firstName} ${firstMessage.user.lastName}`
              : firstMessage.user?.fullName || firstMessage.user?.username
          }`,
          timestamp: firstMessage.createdAt,
          user: firstMessage.user,
          status: "completed",
          icon: PlayIcon,
          iconSolid: PlayIconSolid,
          color: "green",
        });
      }
    }

    // 4. حل شدن تیکت
    if (ticket.resolvedAt && ticket.resolvedByUser) {
      events.push({
        id: "resolved",
        type: "RESOLVED",
        title: "تیکت حل شد",
        description: `توسط ${
          ticket.resolvedByUser?.firstName && ticket.resolvedByUser?.lastName
            ? `${ticket.resolvedByUser.firstName} ${ticket.resolvedByUser.lastName}`
            : ticket.resolvedByUser?.fullName || ticket.resolvedByUser?.username
        }`,
        timestamp: ticket.resolvedAt,
        user: ticket.resolvedByUser,
        status: "completed",
        icon: CheckCircleIcon,
        iconSolid: CheckCircleIconSolid,
        color: "green",
      });
    }

    // 5. بسته شدن تیکت
    if (ticket.closedAt) {
      events.push({
        id: "closed",
        type: "CLOSED",
        title: "تیکت بسته شد",
        description: `در تاریخ ${new Date(ticket.closedAt).toLocaleDateString(
          "fa-IR"
        )}`,
        timestamp: ticket.closedAt,
        user: null,
        status: "completed",
        icon: XCircleIcon,
        iconSolid: XCircleIconSolid,
        color: "gray",
      });
    }

    // 6. لغو تیکت
    if (ticket.cancelledAt && ticket.cancelledByUser) {
      events.push({
        id: "cancelled",
        type: "CANCELLED",
        title: "تیکت لغو شد",
        description: `توسط ${
          ticket.cancelledByUser?.firstName && ticket.cancelledByUser?.lastName
            ? `${ticket.cancelledByUser.firstName} ${ticket.cancelledByUser.lastName}`
            : ticket.cancelledByUser?.fullName ||
              ticket.cancelledByUser?.username
        }`,
        timestamp: ticket.cancelledAt,
        user: ticket.cancelledByUser,
        status: "completed",
        icon: XCircleIcon,
        iconSolid: XCircleIconSolid,
        color: "red",
      });
    }

    // 7. بازگشایی تیکت
    if (ticket.reopenedAt && ticket.reopenedByUser) {
      events.push({
        id: "reopened",
        type: "REOPENED",
        title: "تیکت بازگشایی شد",
        description: `توسط ${
          ticket.reopenedByUser?.firstName && ticket.reopenedByUser?.lastName
            ? `${ticket.reopenedByUser.firstName} ${ticket.reopenedByUser.lastName}`
            : ticket.reopenedByUser?.fullName || ticket.reopenedByUser?.username
        }`,
        timestamp: ticket.reopenedAt,
        user: ticket.reopenedByUser,
        status: "completed",
        icon: ArrowPathIcon,
        iconSolid: ArrowPathIconSolid,
        color: "yellow",
      });
    }

    // 8. ارجاع تیکت
    if (ticket.referredAt && ticket.referredByUser) {
      events.push({
        id: "referred",
        type: "REFERRAL",
        title: "تیکت ارجاع شد",
        description: `توسط ${
          ticket.referredByUser?.firstName && ticket.referredByUser?.lastName
            ? `${ticket.referredByUser.firstName} ${ticket.referredByUser.lastName}`
            : ticket.referredByUser?.fullName || ticket.referredByUser?.username
        } ${
          ticket.assignedToUser
            ? `به ${ticket.assignedToUser.firstName} ${ticket.assignedToUser.lastName}`
            : ""
        }`,
        timestamp: ticket.referredAt,
        user: ticket.referredByUser,
        status: "completed",
        icon: ArrowPathIcon,
        iconSolid: ArrowPathIconSolid,
        color: "indigo",
      });
    }

    // 9. تاریخچه انتساب‌ها (Assignments)
    if (ticket.assignments && ticket.assignments.length > 0) {
      ticket.assignments.forEach((assignment, index) => {
        const fromRole = assignment.fromRole?.name || "نامشخص";
        const toRole = assignment.toRole?.name || "نامشخص";

        events.push({
          id: `assignment-${assignment.id}`,
          type: "ASSIGNMENT",
          title: "تغییر انتساب",
          description: assignment.note || `از ${fromRole} به ${toRole}`,
          timestamp: assignment.createdAt,
          status: "completed",
          icon: UserGroupIcon,
          iconSolid: UserGroupIcon,
          color: "purple",
          assignment: assignment,
        });
      });
    }

    // مرتب‌سازی بر اساس زمان
    return events.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  // تعیین وضعیت فعلی
  const getCurrentStatus = () => {
    const statusMap = {
      NEW: { title: "جدید", color: "blue", icon: CalendarDaysIcon },
      OPEN: { title: "باز", color: "indigo", icon: EyeIcon },
      IN_PROGRESS: { title: "در حال انجام", color: "green", icon: PlayIcon },
      ON_HOLD: { title: "در انتظار", color: "yellow", icon: PauseIcon },
      RESOLVED: { title: "حل شده", color: "green", icon: CheckCircleIcon },
      CLOSED: { title: "بسته", color: "gray", icon: XCircleIcon },
      CANCELLED: { title: "لغو شده", color: "red", icon: XCircleIcon },
      REOPENED: { title: "بازگشایی شده", color: "yellow", icon: ArrowPathIcon },
      REFERRAL: { title: "ارجاع شده", color: "indigo", icon: ArrowPathIcon },
    };

    return statusMap[ticket.status] || statusMap.NEW;
  };

  const timelineEvents = createTimelineEvents();
  const currentStatus = getCurrentStatus();

  // ایجاد workflow diagram
  const createWorkflowDiagram = () => {
    const statuses = ["NEW", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
    const currentIndex = statuses.indexOf(ticket.status);

    return statuses.map((status, index) => {
      const isCompleted = index <= currentIndex;
      const isCurrent = index === currentIndex;
      const statusInfo = {
        NEW: { title: "جدید", color: "blue", icon: CalendarDaysIcon },
        OPEN: { title: "باز", color: "indigo", icon: EyeIcon },
        IN_PROGRESS: { title: "در حال انجام", color: "green", icon: PlayIcon },
        RESOLVED: { title: "حل شده", color: "green", icon: CheckCircleIcon },
        CLOSED: { title: "بسته", color: "gray", icon: XCircleIcon },
      }[status];

      return {
        status,
        title: statusInfo.title,
        icon: statusInfo.icon,
        color: statusInfo.color,
        isCompleted,
        isCurrent,
      };
    });
  };

  const workflowSteps = createWorkflowDiagram();

  // رنگ‌های مختلف برای هر نوع event
  const colorClasses = {
    blue: {
      bg: "bg-blue-100",
      border: "border-blue-500",
      text: "text-blue-700",
      icon: "text-blue-600",
      dot: "bg-blue-500",
    },
    indigo: {
      bg: "bg-indigo-100",
      border: "border-indigo-500",
      text: "text-indigo-700",
      icon: "text-indigo-600",
      dot: "bg-indigo-500",
    },
    green: {
      bg: "bg-green-100",
      border: "border-green-500",
      text: "text-green-700",
      icon: "text-green-600",
      dot: "bg-green-500",
    },
    yellow: {
      bg: "bg-yellow-100",
      border: "border-yellow-500",
      text: "text-yellow-700",
      icon: "text-yellow-600",
      dot: "bg-yellow-500",
    },
    red: {
      bg: "bg-red-100",
      border: "border-red-500",
      text: "text-red-700",
      icon: "text-red-600",
      dot: "bg-red-500",
    },
    gray: {
      bg: "bg-gray-100",
      border: "border-gray-500",
      text: "text-gray-700",
      icon: "text-gray-600",
      dot: "bg-gray-500",
    },
    purple: {
      bg: "bg-purple-100",
      border: "border-purple-500",
      text: "text-purple-700",
      icon: "text-purple-600",
      dot: "bg-purple-500",
    },
  };

  return (
    <div className="bg-white max-w-full">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`p-3 rounded-full ${
              colorClasses[currentStatus.color].bg
            } shadow-md`}
          >
            <currentStatus.icon
              className={`h-8 w-8 ${colorClasses[currentStatus.color].icon}`}
            />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              گردش فرایند تیکت
            </h3>
            <p
              className={`text-base font-medium ${
                colorClasses[currentStatus.color].text
              } flex items-center gap-2`}
            >
              <span className="inline-block w-2 h-2 rounded-full bg-current"></span>
              وضعیت فعلی: {currentStatus.title}
            </p>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex rounded-xl bg-gray-100 p-1 shadow-sm">
          <button
            onClick={() => setViewMode("timeline")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === "timeline"
                ? "bg-white text-gray-900 shadow-md"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ListBulletIcon className="h-4 w-4" />
            نمایش خطی
          </button>
          <button
            onClick={() => setViewMode("diagram")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              viewMode === "diagram"
                ? "bg-white text-gray-900 shadow-md"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ChartBarIcon className="h-4 w-4" />
            نمایش نموداری
          </button>
        </div>
      </div>

      {viewMode === "timeline" ? (
        /* Timeline View */
        <div className="flow-root">
          <ul role="list" className="-mb-8">
            {timelineEvents.map((event, eventIdx) => {
              const colors = colorClasses[event.color] || colorClasses.gray;
              const Icon = event.iconSolid;

              return (
                <li key={event.id}>
                  <div className="relative pb-10">
                    {eventIdx !== timelineEvents.length - 1 ? (
                      <span
                        className="absolute right-6 top-6 -ml-px h-full w-1 bg-gradient-to-b from-gray-200 to-gray-100 rounded-full"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex items-start space-x-4 space-x-reverse">
                      <div className="relative">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-full ${colors.bg} ${colors.border} border-2 shadow-lg`}
                        >
                          <Icon
                            className={`h-6 w-6 ${colors.icon}`}
                            aria-hidden="true"
                          />
                        </div>
                        {/* Pulse animation for current status */}
                        {eventIdx === timelineEvents.length - 1 && (
                          <div
                            className={`absolute -inset-1 rounded-full ${colors.dot} opacity-20 animate-ping`}
                          ></div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`rounded-xl border-2 ${colors.border} ${colors.bg} p-5 shadow-sm hover:shadow-md transition-shadow duration-200`}
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <h4
                                className={`text-lg font-bold ${colors.text}`}
                              >
                                {event.title}
                              </h4>
                              <span
                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${colors.bg} ${colors.text} border-2 ${colors.border} shadow-sm`}
                              >
                                {event.type}
                              </span>
                            </div>
                            <time
                              className="text-sm text-gray-600 font-medium bg-white rounded-lg px-3 py-1 shadow-sm"
                              dateTime={event.timestamp}
                            >
                              {new Date(event.timestamp).toLocaleString(
                                "fa-IR"
                              )}
                            </time>
                          </div>
                          <p className="mt-3 text-base text-gray-700 leading-relaxed">
                            {event.description}
                          </p>
                          {event.user && (
                            <div className="mt-3 inline-flex items-center gap-2 text-sm text-gray-600 bg-white rounded-lg px-3 py-2 shadow-sm">
                              <UserIcon className="h-4 w-4" />
                              <span className="font-medium">
                                {event.user?.firstName && event.user?.lastName
                                  ? `${event.user.firstName} ${event.user.lastName}`
                                  : event.user?.fullName ||
                                    event.user?.username}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        /* Diagram View */
        <div className="space-y-8">
          {/* Workflow Steps */}
          <div className="relative">
            <div className="flex items-center justify-between">
              {workflowSteps.map((step, index) => {
                const colors = colorClasses[step.color] || colorClasses.gray;
                const Icon = step.icon;

                return (
                  <div
                    key={step.status}
                    className="flex flex-col items-center flex-1 relative z-10"
                  >
                    <div
                      className={`relative flex h-16 w-16 items-center justify-center rounded-full border-4 shadow-lg transition-all duration-300 ${
                        step.isCompleted
                          ? `${colors.bg} ${colors.border} transform scale-110`
                          : "bg-gray-100 border-gray-300"
                      } ${
                        step.isCurrent
                          ? "ring-4 ring-offset-4 ring-blue-400 animate-pulse"
                          : ""
                      }`}
                    >
                      <Icon
                        className={`h-8 w-8 ${
                          step.isCompleted ? colors.icon : "text-gray-400"
                        }`}
                      />
                    </div>
                    <div className="mt-4 text-center max-w-24">
                      <p
                        className={`text-sm font-bold ${
                          step.isCompleted ? colors.text : "text-gray-500"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-1 bg-gray-50 px-2 py-1 rounded-full">
                        {step.status}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Connection Lines */}
            <div className="absolute top-8 left-8 right-8 h-1 bg-gray-200 -z-10"></div>
            {workflowSteps.map((step, index) => {
              if (index === workflowSteps.length - 1) return null;
              const nextStep = workflowSteps[index + 1];

              return (
                <div
                  key={`line-${index}`}
                  className={`absolute top-8 h-1 transition-all duration-500 ${
                    step.isCompleted && nextStep.isCompleted
                      ? "bg-gradient-to-r from-green-400 to-green-500"
                      : step.isCompleted
                      ? "bg-gradient-to-r from-green-400 to-gray-200"
                      : "bg-gray-200"
                  }`}
                  style={{
                    left: `${(100 / (workflowSteps.length - 1)) * index + 8}%`,
                    width: `${100 / (workflowSteps.length - 1) - 4}%`,
                    zIndex: -1,
                  }}
                />
              );
            })}
          </div>

          {/* Current Status Details */}
          <div
            className={`rounded-lg border p-4 ${
              colorClasses[currentStatus.color].border
            } ${colorClasses[currentStatus.color].bg}`}
          >
            <h4
              className={`font-medium ${
                colorClasses[currentStatus.color].text
              }`}
            >
              وضعیت فعلی: {currentStatus.title}
            </h4>
            <p className="text-sm text-gray-600 mt-1">
              آخرین به‌روزرسانی:{" "}
              {new Date(ticket.lastActivityAt).toLocaleString("fa-IR")}
            </p>
          </div>
        </div>
      )}

      {/* Progress Section */}
      <div className="mt-8 pt-8 border-t-2 border-gray-100">
        <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              📈 پیشرفت تیکت
            </h4>
            <span className="text-xl font-bold text-blue-600">
              {Math.round((timelineEvents.length / 6) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                colorClasses[currentStatus.color].dot
              } shadow-lg`}
              style={{
                width: `${Math.min((timelineEvents.length / 6) * 100, 100)}%`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="mt-6 grid grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center shadow-sm border border-blue-200">
          <div className="text-3xl font-bold text-blue-900 mb-2">
            {timelineEvents.length}
          </div>
          <div className="text-sm font-medium text-blue-700">مراحل طی شده</div>
          <div className="text-xs text-blue-500 mt-1">از ۶ مرحله کل</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center shadow-sm border border-green-200">
          <div className="text-3xl font-bold text-green-900 mb-2">
            {ticket.messages?.length || 0}
          </div>
          <div className="text-sm font-medium text-green-700">پیام ارسالی</div>
          <div className="text-xs text-green-500 mt-1">تعاملات صورت گرفته</div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center shadow-sm border border-purple-200">
          <div className="text-3xl font-bold text-purple-900 mb-2">
            {Math.floor(
              (new Date() - new Date(ticket.createdAt)) / (1000 * 60 * 60 * 24)
            )}
          </div>
          <div className="text-sm font-medium text-purple-700">
            روز از ایجاد
          </div>
          <div className="text-xs text-purple-500 mt-1">مدت زمان فعالیت</div>
        </div>
      </div>
    </div>
  );
};

export default TicketTimeline;
