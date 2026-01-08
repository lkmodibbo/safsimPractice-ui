import { Avatar, Box, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';

const StudentRow = ({ student, handleStudentCheck, handleSingleSubjectCheck, subjects }) => {
  const [displayStudent, setDisplayStudent] = useState(student);

  useEffect(() => {
    setDisplayStudent(student);
  }, [student]);

  return (
    <tr>
      <td>
        <Box display="inline-flex" style={{ alignItems: 'center' }}>
          <Avatar src={displayStudent.profile_pic} name={displayStudent.name} size="30px" round />
          <Box style={{ marginLeft: '10px' }}>
            <Text block> {displayStudent.name} </Text>
            <Text color={Theme.PrimaryColor}>{displayStudent.student_id}</Text>
          </Box>
        </Box>
      </td>
      <td>
        <Checkbox
          onClick={(e) => handleStudentCheck(e, displayStudent)}
          elevate="high"
          size="20px"
          color={Theme.PrimaryGreen}
        />
      </td>
      {subjects
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((sub) => {
          const checked = displayStudent?.subjects.find(({ id }) => id === sub.id);
          return (
            <td key={sub.id}>
              <Checkbox
                onClick={(e) => handleSingleSubjectCheck(e, displayStudent, sub)}
                checked={checked ? true : false}
                elevate="high"
                size="20px"
              />
            </td>
          );
        })}
    </tr>
  );
};

export default StudentRow;
