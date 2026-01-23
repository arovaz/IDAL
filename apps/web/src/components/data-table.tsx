import type { ReactNode } from "react";

interface DataTableColumn {
  id: string;
  label: string;
}

interface DataTableRow {
  id: string;
  cells: ReactNode[];
}

interface DataTableProps {
  columns: DataTableColumn[];
  rows: DataTableRow[];
}

export function DataTable({ columns, rows }: DataTableProps): JSX.Element {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((column: DataTableColumn) => (
            <th key={column.id}>{column.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row: DataTableRow) => (
          <tr key={row.id}>
            {row.cells.map((cell: ReactNode, index: number) => (
              <td key={`${row.id}-${index.toString()}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
