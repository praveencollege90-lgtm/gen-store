import { ReactNode } from 'react';
import { Card, CardContent } from '../ui/card';

interface DataTableColumn {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps {
  columns: DataTableColumn[];
  data: any[];
  renderCell: (row: any, column: DataTableColumn) => ReactNode;
  emptyMessage?: string;
}

export function DataTable({ columns, data, renderCell, emptyMessage = 'No data available' }: DataTableProps) {
  return (
    <Card className="data-table-card">
      <CardContent className="data-table-content p-0">
        <div className="data-table-wrapper overflow-x-auto">
          <table className="data-table w-full">
            {/* Table Header */}
            <thead className="data-table-header">
              <tr className="data-table-header-row border-b bg-gray-50">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`data-table-header-cell py-3 px-4 text-${column.align || 'left'}`}
                    style={{ width: column.width }}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="data-table-body">
              {data.length === 0 ? (
                <tr className="data-table-empty-row">
                  <td
                    colSpan={columns.length}
                    className="data-table-empty-cell py-8 px-4 text-center text-gray-500"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className="data-table-row border-b hover:bg-gray-50 transition-colors"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`data-table-cell py-3 px-4 text-${column.align || 'left'}`}
                      >
                        {renderCell(row, column)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
