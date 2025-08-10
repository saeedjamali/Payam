"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

export default function SearchableDropdown({
  options = [],
  value,
  onChange,
  onSearch,
  searchTerm,
  placeholder = "انتخاب کنید",
  searchPlaceholder = "جستجو...",
  disabled = false,
  required = false,
  className = "",
  renderOption,
  renderValue,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectedOption = options.find((option) => option.id === value);

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
      if (!isOpen && inputRef.current) {
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }
  };

  const handleSelect = (option) => {
    onChange(option.id);
    setIsOpen(false);
    onSearch("");
  };

  const handleSearchChange = (e) => {
    onSearch(e.target.value);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        onClick={handleToggle}
        className={`
          input cursor-pointer flex items-center justify-between
          ${
            disabled
              ? "bg-gray-100 cursor-not-allowed"
              : "hover:border-blue-300"
          }
          ${isOpen ? "border-blue-500 ring-2 ring-blue-200" : ""}
        `}
      >
        <span className={selectedOption ? "text-gray-900" : "text-gray-500"}>
          {selectedOption
            ? renderValue
              ? renderValue(selectedOption)
              : selectedOption.name
            : placeholder}
        </span>
        <ChevronDownIcon
          className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          {/* Search Input */}
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto">
            {options.length > 0 ? (
              options.map((option) => (
                <div
                  key={option.id}
                  onClick={() => handleSelect(option)}
                  className={`
                     px-3 py-2 cursor-pointer text-sm transition-colors
                     ${
                       value === option.id
                         ? "bg-blue-100 text-blue-900"
                         : "hover:bg-gray-100 text-gray-900"
                     }
                   `}
                >
                  {renderOption ? renderOption(option) : option.name}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500 text-center">
                موردی یافت نشد
              </div>
            )}
          </div>
        </div>
      )}

      {required && <input type="hidden" value={value || ""} required />}
    </div>
  );
}
