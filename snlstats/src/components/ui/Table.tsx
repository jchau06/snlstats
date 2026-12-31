import React from 'react';

interface TableColumn {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  highlight?: boolean;
}

interface TableProps {
  columns: TableColumn[];
  data: Array<Record<string, React.ReactNode>>;
  onSort?: (key: string) => void;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  className?: string;
}

// Full class names, so Tailwind can always find them
const ALIGN = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export function Table({
  columns,
  data,
  onSort,
  sortBy,
  sortOrder = 'asc',
  className = '',
}: TableProps) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[#2C2C2A]">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => {
                  if (col.sortable && onSort) {
                    onSort(col.key);
                  }
                }}
                className={`stat-label py-4 px-5 whitespace-nowrap ${ALIGN[col.align || 'left']} ${
                  col.sortable ? 'cursor-pointer hover:text-primary' : ''
                } ${sortBy === col.key ? 'text-primary' : ''}`}
              >
                {/* The arrow hangs outside the label, so it never shifts the centering */}
                <span className="relative inline-block">
                  {col.label}
                  {col.sortable && (
                    <span
                      className={`absolute left-full top-1/2 -translate-y-1/2 ml-1 text-xs transition-colors duration-base ${
                        sortBy === col.key ? 'text-primary' : 'text-white/20'
                      }`}
                    >
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              className="border-b border-[#2C2C2A] hover:bg-[#1a1a1a] transition-colors duration-base"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-4 px-5 ${ALIGN[col.align || 'left']} ${
                    col.highlight
                      ? 'text-primary font-semibold'
                      : 'text-tertiary'
                  }`}
                >
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}