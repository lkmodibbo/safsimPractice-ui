type EarlyYearsRatingTableProps = {
  tableStructure: {
    headers: {
      name: string;
    }[];
    tableData: {
      scale: string;
    }[];
  };
  tableStyle: any;
};

const EarlyYearsRatingTable = ({ tableStructure, tableStyle }: EarlyYearsRatingTableProps) => {
  return (
    <table className="EarlyYearsRatingTable" style={{ fontSize: '10pt' }}>
      <thead>
        <tr>
          {tableStructure?.headers?.map((headerCell, headerIndex) => (
            <th
              key={headerIndex}
              style={{
                color: tableStyle['early_years_keys']?.color || 'initial',
                background: tableStyle['early_years_keys']?.background || 'initial',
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

export default EarlyYearsRatingTable;
