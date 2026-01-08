import { Box, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useMemo, useState } from 'react';

const ConflictStudentItem = ({
  handleSingleSubjectCheck,
  students,
  subject,
  conflictItem,
  reload,
}) => {
  const student = useMemo(
    () => students.find((student) => student.id === conflictItem?.student_id),
    [students, conflictItem],
  );
  const [displayStudent, setDisplayStudent] = useState(student);

  useEffect(() => {
    setDisplayStudent(student);
  }, [student]);

  const checked = !!student?.subjects.find(({ id }) => id === subject?.id);
  const [isChecked, setIsChecked] = useState(checked);

  useEffect(() => {
    setIsChecked(checked);
  }, [checked]);

  return (
    <div
      style={{ display: 'flex', alignItems: 'center', flexDirection: 'row-reverse' }}
      key={student?.id}
    >
      <div>
        <Box display="inline-flex" style={{ alignItems: 'center' }}>
          <Box style={{ marginLeft: '10px' }}>
            <Text block> {student?.name} </Text>
          </Box>
        </Box>
      </div>
      <div>
        <Checkbox
          onClick={(e) => {
            setIsChecked(e.target.checked);
            handleSingleSubjectCheck(e, displayStudent, subject, true);
            reload();
          }}
          checked={isChecked}
          elevate="high"
          size="20px"
          color={Theme.PrimaryRed}
        />
      </div>
    </div>
  );
};

export default ConflictStudentItem;
