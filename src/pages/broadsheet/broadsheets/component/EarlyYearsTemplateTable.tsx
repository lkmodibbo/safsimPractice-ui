import React from 'react';

type EarlyYearsTableProps = {
  tableStructure: {
    headers: {
      name: string;
    }[];
    tableData: {
      trait: string | undefined;
      subtraits: {
        name: string | undefined;
        score: string;
      }[];
    }[];
  };
  tableStyle: any;
};

const EarlyYearsTable = ({ tableStructure, tableStyle }: EarlyYearsTableProps) => {
  return (
    <table className="EarlyYearsTable" style={{ fontSize: '10pt' }}>
      <thead>
        <tr>
          {tableStructure?.headers?.map((headerCell, headerIndex) => (
            <th
              key={headerIndex}
              style={{
                color: tableStyle['early_year_results']?.color || 'initial',
                background: tableStyle['early_year_results']?.background || 'initial',
              }}
            >
              {headerCell.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tableStructure?.tableData?.map((bodyRow, rowIndex) => (
          <React.Fragment key={rowIndex}>
            <tr>
              <td data-label="status"> </td>
            </tr>
            <tr>
              <td data-label="status">
                <b>{bodyRow.trait}</b>
              </td>
            </tr>
            {bodyRow.subtraits.map((subtrait, subtraitIndex) => (
              <tr key={subtraitIndex}>
                <td data-label="status">{subtrait.name}</td>
                <td data-label="status">{subtrait.score}</td>
              </tr>
            ))}
          </React.Fragment>
        ))}
      </tbody>
    </table>
  );
};

export default EarlyYearsTable;
