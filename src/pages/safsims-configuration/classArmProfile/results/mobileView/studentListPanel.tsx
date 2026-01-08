import { Avatar, Box, Input, Loader, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import styled from 'styled-components';
import Result from './resultView';

const Panel = styled(Box)`
  width: 100%;
  background-color: ${Theme.PrimaryWhite};
  border-radius: ${Theme.PrimaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  min-height: 100vh;
  position: relative;
`;

const StudentBox = styled(Box)`
  width: 100%;
  border-bottom: 1px solid ${Theme.PrimaryBorderColor};
  padding: 15px;
  display: flex;
  align-items: center;

  &:nth-last-of-type() {
    border-bottom: none;
  }
`;

const StudentList = ({
  listOfStudents,
  search,
  getStudentComments,
  getStudentResults,
  studentResults,
  studentComments,
  gettingAssessment,
  addStudentComment,
  loadingComments,
  headTeacher,
  formTeacherClasses,
  buttonLoading,
  student,
  setStudent,
  resultConfig,
}) => {
  const [resultPanel, setResultPanel] = useState<boolean>(false);
  // const [student, setStudent] = useState<any>();

  const termId = useSelector(selectCurrentTerm);

  const handleStudentSelect = (index, data) => {
    setStudent({ index: index, student: data });
    getStudentComments({
      termId: termId,
      studentId: data.id,
    });
  };

  const nextCounter = () => {
    const len = listOfStudents.length;
    const current = student.index;
    let index = current;
    index = current < len - 1 ? current + 1 : 0;

    setStudent({ index: index, student: listOfStudents[index] });
    getStudentComments({
      termId: termId,
      studentId: listOfStudents[index].id,
    });
  };

  const previousCounter = () => {
    const len = listOfStudents.length;
    const current = student.index;
    let index = current;
    index = current > 0 ? current - 1 : len - 1;

    setStudent({ index: index, student: listOfStudents[index] });
    getStudentComments({
      termId: termId,
      studentId: listOfStudents[index].id,
    });
  };

  return (
    <Panel>
      {resultPanel ? (
        gettingAssessment || loadingComments ? (
          <Box pad="250px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <Result
            back={() => setResultPanel(false)}
            student={student.student}
            studentResults={studentResults}
            studentComments={studentComments}
            addStudentComment={addStudentComment}
            headTeacher={headTeacher}
            formTeacherClasses={formTeacherClasses}
            buttonLoading={buttonLoading}
            next={nextCounter}
            previous={previousCounter}
            resultConfig={resultConfig}
          />
        )
      ) : (
        <>
          <Box round pad="15px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Text size={Theme.Paragraph}> Students </Text>
          </Box>
          <Box round pad="15px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
            <Input
              placeholder="Search by name"
              style={{ width: '100%' }}
              onKeyUp={(e) => search(e.target.value)}
            />
          </Box>
          <Box>
            {listOfStudents
              ?.sort((a, b) => a.name.localeCompare(b.name))
              .map((student, index) => {
                return (
                  <StudentBox
                    onClick={() => {
                      setResultPanel(true);
                      handleStudentSelect(index, student);
                    }}
                  >
                    <Avatar round src={student?.photo} name={student.name} size="30px" />
                    <Box margin="0 0 0 10px">
                      <Text block size={Theme.Paragraph}>
                        {student.name}
                      </Text>
                      <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                        {student.code}
                      </Text>
                    </Box>
                  </StudentBox>
                );
              })}
          </Box>
        </>
      )}
    </Panel>
  );
};

export default StudentList;
