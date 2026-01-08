import { Avatar, Box, Grid, Input, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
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
  form,
  allTerms,
  levelSkills,
  listOfStudents,
  search,
  fetchStudentCognitiveAssessment,
  studentSkills,
  skillRatings,
  buttonLoading,
  formTeacherClasses,
  assignSkillRating,
  isFetching,
  currentTerm,
  evaluatorPermission,
}) => {
  const { getFieldProps } = form;
  const filteredTerm = allTerms.filter((term) => term.term_id === currentTerm)[0];

  const [resultPanel, setResultPanel] = useState<boolean>(false);
  const [student, setStudent] = useState<any>();

  const [selectedTerm, setSelectedTerm] = useState({
    label: `${filteredTerm.school_term_definition?.term_definition.description} ${filteredTerm.session?.id}`,
    value: `${filteredTerm.session?.id} ${filteredTerm.term_id}`,
    session_id: filteredTerm.session?.id,
    term_id: filteredTerm.term_id,
  });
  const [selectedGroup, setSelectedGroup] = useState<SelectOptionType | undefined>(undefined);

  useEffect(() => {
    if (levelSkills?.length > 0) {
      setSelectedGroup({
        label: levelSkills[0]?.skill_group?.group_name ?? '',
        value: levelSkills[0]?.skill_group?.id,
      });
    }
  }, [levelSkills]);

  useEffect(() => {
    if (student?.student?.id) {
      fetchStudentCognitiveAssessment({
        studentId: student?.student?.id,
        termId: selectedTerm?.term_id,
        skillGroupId: selectedGroup?.value,
      });
    }
  }, [
    fetchStudentCognitiveAssessment,
    selectedGroup?.value,
    selectedTerm.term_id,
    student?.student?.id,
  ]);

  const handleSelectedTerm = (e) => {
    setSelectedTerm(e);
  };

  const handleSelectedGroup = (e) => {
    setSelectedGroup(e);
  };

  const handleFetchingStudentSkills = (index, elem) => {
    setStudent({ index, student: elem });
  };

  const nextCounter = () => {
    const len = listOfStudents.length;
    const current = student.index;
    let index = current;
    index = current < len - 1 ? current + 1 : 0;

    setStudent({ index: index, student: listOfStudents[index] });
  };

  const previousCounter = () => {
    const len = listOfStudents.length;
    const current = student.index;
    let index = current;
    index = current > 0 ? current - 1 : len - 1;

    setStudent({ index: index, student: listOfStudents[index] });
  };

  return (
    <>
      <Box margin="0 0 15px">
        <Grid sm="1fr">
          <Select
            placeholder="Select term"
            label={<Text size="10px">Term</Text>}
            spaceTop
            style={{ width: '100%' }}
            options={allTerms.map((item) => {
              return {
                label: `${item.school_term_definition?.term_definition.description} ${item.session?.id}`,
                value: `${item.session?.id} ${item.term_id}`,
                session_id: item.session?.id,
                term_id: item.term_id,
              };
            })}
            {...getFieldProps('term', {
              onChange: (e) => handleSelectedTerm(e),
              initialValue: selectedTerm,
            })}
          />
          <Select
            placeholder="Select skill group"
            label={<Text size="10px">Skill Group</Text>}
            spaceTop
            style={{ width: '100%' }}
            options={levelSkills?.map((item) => {
              return {
                label: item?.skill_group?.group_name,
                value: item?.skill_group?.id,
              };
            })}
            {...getFieldProps('group', {
              onChange: (e) => handleSelectedGroup(e),
              initialValue: {
                label: levelSkills[0]?.skill_group?.group_name,
                value: levelSkills[0]?.skill_group?.id,
              },
            })}
          />
        </Grid>
      </Box>
      <Panel>
        {resultPanel ? (
          <Result
            back={() => setResultPanel(false)}
            student={student.student}
            studentSkills={studentSkills}
            skillRatings={skillRatings}
            buttonLoading={buttonLoading}
            formTeacherClasses={formTeacherClasses}
            assignSkillRating={assignSkillRating}
            isFetching={isFetching}
            next={nextCounter}
            previous={previousCounter}
            evaluatorPermission={evaluatorPermission}
          />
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
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((student, index) => {
                  return (
                    <StudentBox
                      onClick={() => {
                        setResultPanel(true);
                        handleFetchingStudentSkills(index, student);
                      }}
                    >
                      <Avatar round src={student?.photo} name={student?.name} size="30px" />
                      <Box margin="0 0 0 10px">
                        <Text block size={Theme.Paragraph}>
                          {student?.name}
                        </Text>
                        <Text size={Theme.Small} color={Theme.PrimaryGrey}>
                          {student?.code}
                        </Text>
                      </Box>
                    </StudentBox>
                  );
                })}
            </Box>
          </>
        )}
      </Panel>
    </>
  );
};

export default createForm()(StudentList);
