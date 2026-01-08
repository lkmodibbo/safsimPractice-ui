import { Avatar, Box, Button, Grid, Loader, RadioButton, Text } from '@flexisaf/flexibull2';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectClassInfo, selectCurrentTerm } from 'redux/configuration/selector';

const Result = ({
  back,
  student,
  studentSkills,
  skillRatings,
  buttonLoading,
  formTeacherClasses,
  assignSkillRating,
  isFetching,
  next,
  previous,
  evaluatorPermission,
}) => {
  const classInfo = useSelector(selectClassInfo);
  const [listOfSkills, setListOfSkills] = useState(studentSkills);
  const [rerender, setRerender] = useState(false);

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  useEffect(() => {
    setListOfSkills([...studentSkills]);
    return () => {
      setListOfSkills([]);
    };
  }, [studentSkills]);

  const handleSkillSelect = (skillIndex, ratingId) => {
    const currentStudent = listOfSkills[skillIndex];
    currentStudent.skill_rating_definition = { id: ratingId };

    listOfSkills.splice(skillIndex, 1, currentStudent);

    setListOfSkills(listOfSkills);
    setRerender(!rerender);
  };

  const selectedSkills = listOfSkills?.map((item) => item?.skill_rating_definition);

  const termId = useSelector(selectCurrentTerm);

  const handleSubmit = () => {
    const data = {
      student_id: student?.id,
      term_id: termId,
      skill_assessments: listOfSkills?.map((item) => {
        return {
          skill_id: item?.skill?.id,
          skill_rating_definition_id: item?.skill_rating_definition?.id,
        };
      }),
    };

    assignSkillRating(data);
  };

  return (
    <>
      <Box
        display="flex"
        pad="15px"
        style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}`, alignItems: 'center' }}
      >
        <Box>
          <Button
            pale
            color="rgba(0, 0, 0, 0)"
            fontColor={Theme.PrimaryGrey}
            iconLeft={<i className="saf-arrow-left" />}
            onClick={back}
          >
            {' '}
            Back{' '}
          </Button>
        </Box>
        <Avatar round src={student?.photo} name={student?.name} size="30px" />
        <Box margin="0 0 0 10px" width="40%">
          <Text block size={Theme.Paragraph}>
            {student?.name}
          </Text>
          <Text size={Theme.Small} color={Theme.PrimaryGrey}>
            {student?.code}
          </Text>
        </Box>
      </Box>
      <Box pad="10px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
        <Button
          pale
          color={Theme.PrimaryFontColor}
          fontColor={Theme.PrimaryFontColor}
          style={{ width: '45%' }}
          spaceRight
          onClick={() => previous()}
        >
          {' '}
          Previous student
        </Button>
        <Button
          pale
          color="#0066F5"
          fontColor="#0066F5"
          style={{ width: '50%' }}
          onClick={() => next()}
        >
          {' '}
          Next student
        </Button>
      </Box>
      <Box></Box>
      {isFetching ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="15px">
          {listOfSkills &&
            listOfSkills?.map((item, index) => (
              <Box
                round
                style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, marginBottom: '10px' }}
              >
                <Box pad="15px">
                  <Text>{item.skill.skill_name}</Text>
                </Box>
                <Box pad="5px 10px" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  <Grid sm="1fr 1fr 1fr" gap="10px">
                    {skillRatings?.map((elem) => (
                      <RadioButton
                        label={elem.rating}
                        key={elem.id}
                        size="18px"
                        elevate="high"
                        name={item.skill.id}
                        spaceRight
                        checked={item?.skill_rating_definition?.id === elem.id}
                        onClick={() => handleSkillSelect(index, elem.id)}
                      />
                    ))}
                  </Grid>
                </Box>
              </Box>
            ))}
          <PermissionChecker
            permission={(isClassFormTeacher || evaluatorPermission) && listOfSkills?.length > 0}
          >
            <Box margin="10px 0 0" align="right">
              <Button
                disabled={selectedSkills && selectedSkills.some((item) => item === null)}
                onClick={() => handleSubmit()}
                progress={buttonLoading}
              >
                Save Skill
              </Button>
            </Box>
          </PermissionChecker>
        </Box>
      )}
    </>
  );
};

export default Result;
