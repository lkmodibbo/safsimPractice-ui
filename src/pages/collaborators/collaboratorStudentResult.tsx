import { Avatar, Box, Button, Grid, Loader, RadioButton, Select, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import {
  SkillAssessment,
  SkillConfiguration,
  SkillDto,
  SkillRatingDefinitionDto,
  SubCollaboratorDto,
  SubCollaboratorStudentSkillAssessmentRequest,
} from 'generated';
import { SimpleTable } from 'pages/safsims-configuration/classArmProfile/styles/table';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import { useCollaboratorSkills } from './hooks/useCollaboratorSkills';

interface studentPropsI {
  id: string | undefined;
  name: string;
  code: string | undefined;
  photo: string | undefined;
  class: string;
  class_level_id: string | undefined;
}

interface IProps {
  student: studentPropsI;
  skillsGroup: SkillConfiguration[];
  skillRatings: SkillRatingDefinitionDto[];
  termId: string;
  next: () => void;
  permission: boolean;
  subCollaborator: SubCollaboratorDto;
}

const CollaboratorStudentResult = (props: IProps) => {
  const { student, skillRatings, termId, permission, skillsGroup, subCollaborator } = props;

  const [skillAssessment, setSkillAssessment] = useState<SkillAssessment[]>([]);

  // Logic to Manage the skill group option & selection
  const [selectedGroup, setSelectedGroup] = useState<SelectOptionType>(null);
  const [skillsList, setSkillsList] = useState<SkillDto[]>([]);

  useEffect(() => {
    return () => {
      setSelectedGroup(null);
      setSkillsList([]);
      setSkillAssessment([]);
    };
  }, [student]);

  useEffect(() => {
    if (skillsGroup?.length > 0) {
      if (skillsGroup[0]) {
        setSelectedGroup({
          label: skillsGroup[0]?.skill_group?.group_name ?? '',
          value: skillsGroup[0]?.skill_group?.id,
          extra: skillsGroup[0],
        });
        setSkillsList(skillsGroup[0]?.skills ?? []);
      }
    } else {
      setSelectedGroup(null);
      setSkillsList([]);
      setSkillAssessment([]);
    }
    // return {setSelectedGroup(null)};
  }, [skillsGroup, student?.id]);

  const handleGroupChange = (value) => {
    setSelectedGroup(value);
    setSkillsList(value?.extra?.skills);
  };

  const { loadingFetch, loadingSave, postCollaboratorSkills, getCollaboratorSkills } =
    useCollaboratorSkills();

  const fetchStudentCognitiveAssessment = useCallback(
    async (payload: { studentId?: string | undefined; skillGroupId?: string | undefined }) => {
      const data = {
        studentId: payload?.studentId as string,
        termId: termId as string,
        skillGroupId: payload?.skillGroupId as string,
        subCollaboratorId: subCollaborator?.id as string,
      };
      if (data?.subCollaboratorId && data?.studentId && data?.termId && data?.skillGroupId) {
        const { success, response } = await getCollaboratorSkills(data);
        if (success) {
          const studentAssessment =
            response?.assessments?.find(
              (item) => item?.skill_group?.id === payload?.skillGroupId,
            ) ?? {};
          const newlist =
            studentAssessment?.skill_assessments?.map((item) => ({
              skill_id: item?.skill?.id as string,
              skill_rating_definition_id: item?.skill_rating_definition?.id as string,
            })) ?? [];
          setSkillAssessment(newlist);
        } else {
          setSkillAssessment([]);
        }
      }
    },
    [getCollaboratorSkills, subCollaborator?.id, termId],
  );

  useEffect(() => {
    if (selectedGroup?.value) {
      fetchStudentCognitiveAssessment({
        studentId: student?.id,
        skillGroupId: selectedGroup?.value,
      });
    }
  }, [fetchStudentCognitiveAssessment, selectedGroup?.value, student?.id]);

  const handleSkillSelect = (skillIndex, ratingId) => {
    const skill = skillsList[skillIndex];
    const data = {
      skill_id: skill?.id as string,
      skill_rating_definition_id: ratingId as string,
    };

    const newList = [...skillAssessment];
    const existIndex = newList?.findIndex((sa) => sa?.skill_id === skill?.id);
    if (existIndex > -1) {
      newList.splice(existIndex, 1, data);
    } else {
      newList.push(data);
    }
    setSkillAssessment(newList);
  };

  const handleSubmit = async () => {
    const payload = {
      student_id: student?.id,
      term_id: termId,
      skill_assessments: skillAssessment,
      sub_collaborator_id: subCollaborator?.id,
    } as SubCollaboratorStudentSkillAssessmentRequest;

    await postCollaboratorSkills(payload);
  };

  return (
    <>
      <div className="gb_student">
        <Avatar src={student?.photo} name={`${student?.name}`} size="60px" round />
        <div>
          <Text bold block size="1.1em">
            {student?.name}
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
        {loadingFetch ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : (
          <div className="gb_result">
            <Box pad="30px 20px 20px">
              <Grid default="max-content auto max-content">
                <Select
                  placeholder="Select skill group"
                  label={<Text size="10px">Skill Group</Text>}
                  options={skillsGroup?.map((item) => {
                    return {
                      label: item?.skill_group?.group_name,
                      value: item?.skill_group?.id,
                      extra: item,
                    };
                  })}
                  value={selectedGroup}
                  onChange={(value) => handleGroupChange(value)}
                />
              </Grid>
            </Box>
            {skillsList?.length > 0 ? (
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
                    {skillsList &&
                      skillsList.map((item, index) => {
                        const assessment = skillAssessment?.find((sa) => sa.skill_id === item?.id);
                        return (
                          <tr key={`${index}-${item?.id}`}>
                            <td className="br lm-60">
                              <Box pad="28px 10px" display="flex" height="100%">
                                <Text>{item.skill_name}</Text>
                              </Box>
                            </td>
                            <td>
                              <Box pad="15px 10px" style={{ display: 'flex', flexWrap: 'wrap' }}>
                                {skillRatings?.map((elem) => (
                                  <RadioButton
                                    checked={assessment?.skill_rating_definition_id === elem?.id}
                                    onClick={() => handleSkillSelect(index, elem.id)}
                                    label={elem.rating}
                                    key={elem.id}
                                    size="18px"
                                    elevate="high"
                                    name={item?.skill_name}
                                    spaceRight
                                  />
                                ))}
                              </Box>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </SimpleTable>
                <PermissionChecker permission={permission}>
                  <div className="gb_button">
                    <Box align="right">
                      <Button
                        disabled={loadingSave || skillAssessment?.length !== skillsList?.length}
                        onClick={() => handleSubmit()}
                        progress={loadingSave}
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

export default CollaboratorStudentResult;
