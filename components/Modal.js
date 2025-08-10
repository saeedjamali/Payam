"use client";

import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";

export default function Modal({
  isOpen,
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
}) {
  const showModal = isOpen !== undefined ? isOpen : open;
  return (
    <Transition.Root show={showModal} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/50" />
        </Transition.Child>

        <div className="fixed inset-0 z-50 w-screen overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-2"
              enterTo="opacity-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-2"
            >
              <Dialog.Panel
                className={`w-full transform overflow-hidden rounded-lg bg-white p-6 shadow-xl ${
                  size === "sm"
                    ? "max-w-sm"
                    : size === "md"
                    ? "max-w-lg"
                    : size === "lg"
                    ? "max-w-2xl"
                    : size === "xl"
                    ? "max-w-4xl"
                    : "max-w-lg"
                }`}
              >
                {title && (
                  <Dialog.Title className="text-lg font-semibold text-gray-900 mb-3">
                    {title}
                  </Dialog.Title>
                )}
                <div>{children}</div>
                {footer && (
                  <div className="mt-4 flex justify-end gap-2">{footer}</div>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
