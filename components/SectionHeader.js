"use client";

export default function SectionHeader({
  title,
  subtitle,
  actions,
  icon: Icon,
}) {
  return (
    <div className="card-header">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <Icon className="h-6 w-6 text-blue-600" />
          </div>
        )}
        <div>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-gray-600 mt-1 text-sm">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
