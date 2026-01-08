import { Box, Text } from '@flexisaf/flexibull2';
import { useEffect, useMemo, useState } from 'react';
import Error from '../../../../../../assets/error-bound.svg';
import SubjectRow from './subjectRow';

const SingleStudentAllSubjectsConflict = ({
  handleSingleSubjectCheck,
  students,
  conflictItem,
  reload,
}) => {
  const student = useMemo(
    () => students.find((student) => student.id === conflictItem?.student_id),
    [students, conflictItem],
  );
  const subjects = useMemo(() => conflictItem?.subjects, [conflictItem]);
  const [displayStudent, setDisplayStudent] = useState(student);

  useEffect(() => {
    setDisplayStudent(student);
  }, [student]);

  return (
    <Box style={{ padding: '15px' }}>
      <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box>
          <img src={Error} alt="Error Image" width={108} height={94} />
        </Box>
        <Text size="18px" style={{ fontWeight: '600' }}>
          Unassign Subject
        </Text>
        <Box style={{ textAlign: 'center', paddingTop: '20px' }}>
          <Text>
            {`The following subjects have scores. Are you sure you want to unassign these subject(s): “`}
            {subjects.map(
              (s, index) => `${s.subject_name}${index < subjects.length - 1 ? ', ' : ''}`,
            )}
            {`” from `}
            <Text style={{ fontWeight: 'bold' }}>{student?.name}</Text>
            {`'s list of subjects?`}
          </Text>
        </Box>
      </Box>
      <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'baseline' }}>
        {subjects
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((sub) => {
            return (
              <Box
                key={sub.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'row-reverse',
                }}
              >
                <Text style={{}}>{sub.subject_name}</Text>
                <SubjectRow
                  subject={sub}
                  student={displayStudent}
                  handleSingleSubjectCheck={handleSingleSubjectCheck}
                  reload={reload}
                />
              </Box>
            );
          })}
      </Box>
    </Box>
  );
};

export default SingleStudentAllSubjectsConflict;
