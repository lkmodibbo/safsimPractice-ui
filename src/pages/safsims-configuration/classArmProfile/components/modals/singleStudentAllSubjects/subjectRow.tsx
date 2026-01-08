import { Checkbox } from '@flexisaf/flexibull2';
import { useMemo, useState } from 'react';

const SubjectRow = ({ subject, handleSingleSubjectCheck, student, reload }) => {
  const checked = useMemo(
    () => student?.subjects.find(({ id }) => id === subject.id),
    [student, subject],
  );
  const [isChecked, setIsChecked] = useState<boolean>(!!checked);

  return (
    <td>
      <Checkbox
        onClick={(e) => {
          setIsChecked(e.target.checked);
          handleSingleSubjectCheck(e, student, subject, true);
          reload();
        }}
        checked={isChecked}
        elevate="high"
        size="20px"
        color="red"
      />
    </td>
  );
};

export default SubjectRow;
