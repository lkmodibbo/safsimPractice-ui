import { Box, Button, Text } from '@flexisaf/flexibull2';
import WarningIcon from 'assets/warning-svg.svg';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect, useMemo, useState } from 'react';
import Error from '../../../../../assets/error-bound.svg';

const SingleSubjectConflict = ({
  handleSingleSubjectCheck,
  students,
  subjects,
  conflictItem,
  reload,
  onClose,
}) => {
  const student = useMemo(
    () => students.find((student) => student.id === conflictItem?.student_id),
    [students, conflictItem],
  );
  const subject = useMemo(
    () => subjects.find((subject) => subject.id === conflictItem?.subject_id),
    [subjects, conflictItem],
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
    <Box>
      <Box style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box>
          <img src={Error} alt="Error Image" width={108} height={94} />
        </Box>
        <Text size="18px" style={{ fontWeight: '600' }}>
          Unassign Subject
        </Text>
        <Box style={{ textAlign: 'center' }}>
          <Text>
            {`Are you sure you want to unassign “`}
            <b>{subject?.subject_name}</b>
            {`” from `}
            <Text style={{ fontWeight: 'bold' }}>{student?.name}</Text>
            {` list of subjects?`}
          </Text>
        </Box>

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
            This is an irreversal action. Any existing scores belonging to the student on this
            subject would be permanently deleted.
          </Text>
        </Box>
      </Box>
      <Box pad="20px" style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button pale onClick={onClose} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
          Cancel
        </Button>
        <Button
          onClick={(e) => {
            setIsChecked(e.target.checked);
            handleSingleSubjectCheck(e, displayStudent, subject, true);
            reload();
            onClose();
          }}
          color={Theme.PrimaryRed}
        >
          Yes, unassign subject
        </Button>
      </Box>
    </Box>
  );
};

export default SingleSubjectConflict;
