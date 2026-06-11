import React from 'react'
import './Table.css'

function Table({ columns, data, onEdit, onDelete, onVerify }) {
  return (
    <div className="table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key}>{col.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {columns.map(col => {
                let cellContent
                
                if (col.render) {
                  cellContent = col.render(row)
                } else {
                  const value = row[col.key]
                  cellContent = typeof value === 'object' && value !== null && value.name 
                    ? value.name 
                    : value
                }
                
                return (
                  <td key={col.key}>{cellContent}</td>
                )
              })}
              <td className="actions">
                {onEdit && (
                  <button className="action-btn edit" onClick={() => onEdit(row)}>✏️</button>
                )}
                {onVerify && !row.paymentVerified && (
                  <button className="action-btn verify" onClick={() => onVerify(row)}>✅ Verify</button>
                )}
                {onDelete && (
                  <button className="action-btn delete" onClick={() => onDelete(row)}>🗑️</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table
