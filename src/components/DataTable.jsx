import { useMemo, useState } from "react";

function DataTable({ columns: initialColumns, data: initialData }) {
  const [columns] = useState(
    [...initialColumns].sort((a, b) => a.ordinalNo - b.ordinalNo)
  );

  const [rows, setRows] = useState(initialData);

  const [visibleColumnIds, setVisibleColumnIds] = useState(
    columns.map((col) => col.id)
  );

  const [editingCell, setEditingCell] = useState(null);
  const [editingValue, setEditingValue] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  const toggleColumn = (id) => {
    setVisibleColumnIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCellClick = (rowId, colId) => {
    const row = rows.find((r) => r.id === rowId);
    const col = columns.find((c) => c.id === colId);

    if (!row || !col) return;

    const value = row[colId];
    const displayValue = col.type === "boolean" ? (value ? "Yes" : "No") : value;

    setEditingValue(displayValue ?? "");
    setEditingCell({ rowId, colId });
  };

  const handleSave = (rowId, colId, newValue) => {
    const col = columns.find((c) => c.id === colId);

    let actualValue = newValue;

    if (col?.type === "boolean") {
      actualValue = newValue === "Yes";
    }

    if (col?.type === "number") {
      actualValue = Number(newValue);
    }

    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, [colId]: actualValue } : row
      )
    );

    setEditingCell(null);
    setEditingValue("");
  };

  const visibleColumns = useMemo(
    () => columns.filter((col) => visibleColumnIds.includes(col.id)),
    [columns, visibleColumnIds]
  );

  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return rows.slice(startIndex, startIndex + rowsPerPage);
  }, [rows, currentPage]);

  const tableRows = useMemo(() => {
    return paginatedRows.map((row) => (
      <tr key={row.id}>
        {visibleColumns.map((col) => {
          const value = row[col.id];

          const displayValue =
            col.type === "boolean" ? (value ? "Yes" : "No") : value;

          const isEditing =
            editingCell?.rowId === row.id && editingCell?.colId === col.id;

          return (
            <td key={col.id} onClick={() => handleCellClick(row.id, col.id)}>
              {isEditing ? (
                col.type === "boolean" ? (
                  <select
                    value={editingValue}
                    onChange={(e) => handleSave(row.id, col.id, e.target.value)}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                ) : col.type === "selection" ? (
                  <select
                    value={editingValue}
                    onChange={(e) => handleSave(row.id, col.id, e.target.value)}
                  >
                    {col.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={col.type === "number" ? "number" : "text"}
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onBlur={() => handleSave(row.id, col.id, editingValue)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSave(row.id, col.id, editingValue);
                      }
                    }}
                    autoFocus
                  />
                )
              ) : (
                displayValue
              )}
            </td>
          );
        })}
      </tr>
    ));
  }, [paginatedRows, visibleColumns, editingCell, editingValue]);

  return (
    <div className="table-page">
      <div className="checkbox-panel">
        {columns.map((col) => (
          <label key={col.id} className="checkbox-label">
            <input
              type="checkbox"
              checked={visibleColumnIds.includes(col.id)}
              onChange={() => toggleColumn(col.id)}
            />
            <span>{col.title}</span>
          </label>
        ))}
      </div>

      <table className="data-table" border="1">
        <thead>
          <tr>
            {visibleColumns.map((col) => (
              <th key={col.id} style={{ width: col.width }}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>{tableRows}</tbody>
      </table>

      <div className="pagination">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Previous
        </button>

        <span>
          Page {currentPage} of {totalPages}
        </span>

        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default DataTable;
