type ScaleTableProps = {
  tableStructure: {
    headers: {
      name: string;
    }[];
    tableData:
      | {
          scale: string;
        }[]
      | undefined;
  };
  tableStyle: any;
};

const ScaleTable = ({ tableStructure, tableStyle }: ScaleTableProps) => {
  return (
    <table className="ScaleTable" style={{ fontSize: '10pt' }}>
      <thead>
        <tr>
          {tableStructure?.headers?.map((headerCell, headerIndex) => (
            <th
              key={headerIndex}
              style={{
                color: tableStyle['scale']?.color || 'initial',
                background: tableStyle['scale']?.background || 'initial',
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

export default ScaleTable;
