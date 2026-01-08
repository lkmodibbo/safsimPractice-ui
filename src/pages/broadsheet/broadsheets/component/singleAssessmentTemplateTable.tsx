type SingleAssessmentTemplateTableProps = {
  headers: {
    name: string;
  }[];
  tableData: {
    assessment_name: string;
    assessment: string;
    grade: string;
    weighted_score: any;
  }[];
};

const SingleAssessmentTemplateTable = ({
  tableStructure,
}: {
  tableStructure: SingleAssessmentTemplateTableProps[];
}) => {
  return (
    <div>
      {tableStructure?.map((subject, subjectIndex) => (
        <table key={subjectIndex} className="CellTable" style={{ fontSize: '10pt' }}>
          <thead>
            <tr>
              {subject?.headers?.map((headerCell, headerIndex) => (
                <th key={headerIndex}>{headerCell.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {subject?.tableData?.map((bodyRow, rowIndex) => (
              <tr key={rowIndex} style={{ background: '#e6e6e6' }}>
                {Object.values(bodyRow).map((tableCell: any, cellIndex) => (
                  <td key={cellIndex}>{tableCell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
};

export default SingleAssessmentTemplateTable;
