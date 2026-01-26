import type { ReactNode } from "react";

interface DataTableColumn {
  id: string;
  label: ReactNode;
  sortable?: boolean;
}

interface DataTableRow {
  id: string;
  cells: ReactNode[];
}

interface DataTableSortState {
  columnId: string;
  direction: "asc" | "desc";
}

interface DataTableProps {
  columns: DataTableColumn[];
  rows: DataTableRow[];
  sortState?: DataTableSortState | null;
  onSort?: (columnId: string) => void;
}

export function DataTable({ columns, rows, sortState, onSort }: DataTableProps): JSX.Element {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {columns.map((column: DataTableColumn) => (
            <th key={column.id}>
              {column.sortable && onSort ? (
                <button
                  type="button"
                  className="table-sort"
                  data-active={sortState?.columnId === column.id}
                  onClick={() => onSort(column.id)}
                >
                  <span>{column.label}</span>
                  <span className="table-sort-indicator" aria-hidden="true">
                    {sortState?.columnId === column.id ? (sortState.direction === "asc" ? "A-Z" : "Z-A") : "A-Z"}
                  </span>
                </button>
              ) : (
                column.label
              )}
            </th>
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
