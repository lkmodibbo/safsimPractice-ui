import { Box, Text } from '@flexisaf/flexibull2';
import WarningIcon from 'assets/warning-svg.svg';
import { useMemo } from 'react';
import Error from '../../../../../../assets/error-bound.svg';

import { Theme } from 'config/theme';
import { lighten } from 'polished';
import ConflictStudentItem from './conflictStudentItem';

const SingleSubjectAllStudentsConflict = ({
  handleSingleSubjectCheck,
  students,
  subjects,
  conflictItem,
  reload,
}) => {
  const conflict = useMemo(() => conflictItem?.students, [conflictItem]);
  const subject = useMemo(() => conflictItem?.subject, [conflictItem]);

  const conflictStudents = useMemo(
    () =>
      students
        .filter((student) => conflict.find(({ id }) => id === student.id))
        .sort((a, b) => a.student_id > b.student_id),
    [students, conflict],
  );

  return (
    <Box style={{ padding: '15px' }}>
      <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Text
          style={{
            fontWeight: '600',
            border: '1px solid black',
            borderRadius: '5px',
            padding: '2px 5px',
            color: '#0066F5',
            marginBottom: '20px',
          }}
        >{`${subject?.subject_name}`}</Text>
        <Box>
          <img src={Error} alt="Error Image" width={108} height={94} />
        </Box>
        <Text size="18px" style={{ fontWeight: '600' }}>
          Unassign Subject
        </Text>
        <Text style={{ textAlign: 'center' }}>
          {`Are you sure you want to unassign "${subject?.subject_name}" for all students`}
        </Text>

        <Box
          pad="20px"
          margin="10px 0"
          style={{
            display: 'flex',
            alignItems: 'center',
            background: lighten(0.3, Theme.PrimaryBlue),
            borderRadius: Theme.SecondaryRadius,
          }}
        >
          <img src={WarningIcon} alt="warningIcon" />
          <Text>
            This is an irreversal action. Any existing scores belonging to the unselected student on
            the list for this subject would be permanently deleted.
          </Text>
        </Box>

        <Box style={{ textAlign: 'left', paddingTop: '20px' }}>
          <Text style={{ fontWeight: '600' }}>Students List</Text>
          <br />
          <Text>
            Please unselect the student you want this subject to be removed from. This action will
            delete any existing scores for the unselected student permanently.
          </Text>
        </Box>
      </Box>
      <Box
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'baseline',
          height: '300px',
          overflow: 'auto',
        }}
      >
        {conflictStudents
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((student) => (
            <ConflictStudentItem
              key={student.id}
              conflictItem={{ student_id: student?.id }}
              handleSingleSubjectCheck={handleSingleSubjectCheck}
              students={students}
              subject={subject}
              reload={reload}
            />
          ))}
      </Box>
    </Box>
  );
};

export default SingleSubjectAllStudentsConflict;
