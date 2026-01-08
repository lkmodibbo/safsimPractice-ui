import { Avatar, Box, Button, Loader, RadioButton, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import { SimpleTable } from 'pages/safsims-configuration/classArmProfile/styles/table';
import { lighten } from 'polished';
import { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectClassInfo } from 'redux/configuration/selector';
import styled, { css } from 'styled-components';
import { IClassInfo } from '../interface';

const Tile = styled.div`
  background-color: ${(props) => (props.approved ? '#FFF' : lighten(0.28, Theme.PrimaryGrey))};
  color: ${(props) => (props.approved ? Theme.PrimaryFontColor : Theme.PrimaryGrey)};
  border-radius: ${Theme.PrimaryRadius};
  font-size: 15px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
  height: 57px;

  ${(props) =>
    props.approved &&
    css`

        &::before {
            position: absolute;
            content: attr(data-text);
            left:20%;
     X       transform:translateY(-50%);
            bottom:65%;
            margin-bottom:15px;
            padding: 5px 10px;
            border-radius: ${Theme.PrimaryRadius};
            color: rgba(255, 255, 255, .62);
            background-color: #7A8599;
            text-align: left;
            display:none;
            font-size: 10px;
            z-index: 2;
            min-width: 107px;
        }

        &:hover {
            &::before {
                display: block;
            } 
        }
    `}

  &::after {
    background-color: ${(props) =>
      props.approved ? Theme.PrimaryGreen : lighten(0.2, Theme.PrimaryGrey)};
    position: absolute;
    content: '';
    height: 6px;
    width: 6px;
    top: 5px;
    right: 5px;
    border-radius: 50%;
  }
`;
interface IListOfStudents {
  id: string;
  name: string;
  code: string;
  photo: string | undefined;
}

interface IProps {
  student: IListOfStudents;
  skillRatings;
  isFetching: boolean;
  studentSkills: any;
  assignSkillRating: (data: any) => void;
  buttonLoading: boolean;
  termData:
    | {
        label: string;
        value: string;
        session_id: string;
        term_id: string;
      }
    | undefined;
  formTeacherClasses: IClassInfo[];
  next: () => void;
}

const StudentResult = (props: IProps) => {
  const {
    student,
    skillRatings,
    isFetching,
    studentSkills,
    assignSkillRating,
    buttonLoading,
    termData,
    formTeacherClasses,
  } = props;

  const classInfo = useSelector(selectClassInfo);
  const [studentInfo, setStudentInfo] = useState<IListOfStudents | null>(props.student);
  const [listOfSkills, setListOfSkills] = useState(studentSkills);
  const [rerender, setRerender] = useState(false);

  const isClassFormTeacher = !!formTeacherClasses?.find(
    (item) =>
      item?.class_level?.id === classInfo?.class_level?.id && item?.arm?.id === classInfo?.arm?.id,
  );

  useEffect(() => {
    setStudentInfo(student);
    return () => {
      setStudentInfo(null);
    };
  }, [student]);

  useEffect(() => {
    setListOfSkills(studentSkills);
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

  const handleSubmit = () => {
    const data = {
      student_id: studentInfo?.id,
      term_id: termData?.term_id,
      skill_assessments: listOfSkills.map((item) => {
        return {
          skill_id: item.skill.id,
          skill_rating_definition_id: item?.skill_rating_definition?.id,
        };
      }),
    };

    assignSkillRating(data);
  };

  const selectedSkills = listOfSkills.map((item) => item.skill_rating_definition);

  return (
    <>
      <div className="gb_student">
        <Avatar src={studentInfo?.photo} name={studentInfo?.name} size="60px" round />
        <div>
          <Text bold block size="1.1em">
            {studentInfo?.name}{' '}
          </Text>
          <Text size="0.8em">Performance Records</Text>
        </div>
        <div>
          {' '}
          <Button
            pale
            color="rgba(0, 0, 0, 0)"
            fontColor={Theme.PrimaryColor}
            onClick={() => props.next()}
            iconRight={<i className="flexibull-right" />}
          >
            Next Student
          </Button>
        </div>
      </div>
      <div className="gb_grade">
        {isFetching ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <div className="gb_result">
            {listOfSkills.length ? (
              <Fragment>
                <SimpleTable>
                  <thead>
                    <tr>
                      <th className="br lm-60" style={{ textAlign: 'left' }}>
                        <Box pad="15px 10px">Skill</Box>
                      </th>
                      <th style={{ textAlign: 'left' }}>
                        <Box pad="15px 10px">Grades</Box>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {listOfSkills &&
                      listOfSkills.map((item, index) => (
                        <tr key={item.skill.id}>
                          <td className="br lm-60">
                            <Box pad="28px 10px" display="flex" height="100%">
                              <Text>{item.skill.skill_name}</Text>
                            </Box>
                          </td>
                          <td>
                            <Box pad="15px 10px">
                              {skillRatings?.map((elem) => (
                                <RadioButton
                                  checked={item?.skill_rating_definition?.id === elem.id}
                                  onClick={() => handleSkillSelect(index, elem.id)}
                                  label={elem.rating}
                                  key={elem.id}
                                  size="18px"
                                  elevate="high"
                                  name={item.skill.id}
                                  spaceRight
                                />
                              ))}
                            </Box>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </SimpleTable>
                <PermissionChecker permission={isClassFormTeacher}>
                  <div className="gb_button">
                    <Box align="right">
                      <Button
                        disabled={selectedSkills && selectedSkills.some((item) => item === null)}
                        onClick={() => handleSubmit()}
                        progress={buttonLoading}
                      >
                        Save Skill
                      </Button>
                    </Box>
                  </div>
                </PermissionChecker>
              </Fragment>
            ) : (
              <CustomEmptyState image={StudentEmpty} title="There are currently no records." />
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default StudentResult;
