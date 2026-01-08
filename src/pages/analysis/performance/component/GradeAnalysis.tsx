import { Table } from '@flexisaf/flexibull2';

const GradeAnalysis = ({ gradeAnalysisData }) => {
  const gradeHeaders: string[] = [];

  const sortedSubjects = gradeAnalysisData?.subject_grade_analysis
    ? [...gradeAnalysisData.subject_grade_analysis].sort((a, b) => {
        const subjectA = a.subject || '';
        const subjectB = b.subject || '';
        return subjectA.localeCompare(subjectB);
      })
    : [];

  gradeAnalysisData?.subject_grade_analysis?.forEach((subject) => {
    Object.keys(subject.grade_distribution || {}).forEach((grade) => {
      if (!gradeHeaders.includes(grade)) {
        gradeHeaders.push(grade);
      }
    });
  });
  gradeHeaders.sort();

  return (
    <>
      <Table striped>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Subject</th>
              {gradeHeaders.map((grade, index) => (
                <th key={index} style={{ textAlign: 'center' }}>
                  {grade}
                </th>
              ))}
              <th>No. of Students</th>
            </tr>
          </thead>
          <tbody>
            {sortedSubjects.map?.((subject, index) => {
              return (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{subject?.subject}</td>

                  {gradeHeaders?.map((grade, gradeIndex) => (
                    <td key={gradeIndex} style={{ textAlign: 'center' }}>
                      {subject.grade_distribution?.[grade] || 0}
                    </td>
                  ))}

                  <td> {subject?.total_students || 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Table>
    </>
  );
};

export default GradeAnalysis;
