"use client";

export default function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / (pageSize || 10)));
  const canPrev = page > 1;
  const canNext = page < totalPages;
  return (
    <div className="flex items-center justify-between mt-4 text-sm text-gray-700">
      <div>
        صفحه {page} از {totalPages} • کل: {total || 0}
      </div>
      <div className="flex items-center gap-2">
        <select
          className="input h-9 w-auto"
          value={pageSize}
          onChange={(e) =>
            onPageSizeChange?.(parseInt(e.target.value || "10", 10))
          }
        >
          {[5, 10, 20, 50].map((n) => (
            <option key={n} value={n}>
              {n} در صفحه
            </option>
          ))}
        </select>
        <button
          className="btn-secondary h-9"
          disabled={!canPrev}
          onClick={() => canPrev && onPageChange?.(page - 1)}
        >
          قبلی
        </button>
        <button
          className="btn-secondary h-9"
          disabled={!canNext}
          onClick={() => canNext && onPageChange?.(page + 1)}
        >
          بعدی
        </button>
      </div>
    </div>
  );
}
