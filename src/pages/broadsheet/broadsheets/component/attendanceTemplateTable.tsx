type AttendanceTemplateTableProps = {
  tableStructure: {
    headers: {
      name: string;
    }[];
    tableData: {
      days_present: number | undefined;
      days_absent: number | undefined;
      days_late: number | undefined;
      days_recorded: number | undefined;
      days_not_recorded: number | undefined;
    }[];
  };
  tableStyle: any;
};

const AttendanceTemplateTable = ({ tableStructure, tableStyle }: AttendanceTemplateTableProps) => {
  return (
    <table className="AttendanceTable">
      <thead>
        <tr>
          {tableStructure?.headers?.map((headerCell, headerIndex) => (
            <th
              key={headerIndex}
              style={{
                color: tableStyle['attendance']?.color || 'initial',
                background: tableStyle['attendance']?.background || 'initial',
              }}
            >
              {headerCell.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableStructure?.tableData?.map((bodyRow, rowIndex) => (
          <tr key={rowIndex}>
            {Object.values(bodyRow).map((tableCell: any, cellIndex) => (
              <td key={cellIndex}>{tableCell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default AttendanceTemplateTable;
