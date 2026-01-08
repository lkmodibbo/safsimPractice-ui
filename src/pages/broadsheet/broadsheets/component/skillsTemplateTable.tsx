type SkillsTemplateTableProps = {
  data: {
    headers: {
      name: string | undefined;
    }[];
    tableData: {
      skill: string | undefined;
      rating: string;
    }[];
  };
  styles: any;
};

const SkillsTemplateTable = ({ data, styles }: SkillsTemplateTableProps) => {
  return (
    <>
      <thead>
        {data.headers.map((headerCell) => {
          return (
            <th
              style={{
                color: `${styles['skills1'] && styles['skills1']?.color}`,
                backgroundColor: `${styles['skills1'] && styles['skills1']?.background}`,
              }}
            >
              {headerCell.name}
            </th>
          );
        })}
      </thead>
      <tbody>
        {data?.tableData &&
          data?.tableData.map((bodyRow) => {
            return (
              <tr>
                {Object.values(bodyRow).map((tableCell: any) => {
                  return <td>{tableCell}</td>;
                })}
              </tr>
            );
          })}
      </tbody>
    </>
  );
};

export default SkillsTemplateTable;
