import { Box, Grid, Input, Loader, Select, Text } from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import { SkillConfiguration, SkillRatingDefinitionDto } from 'generated';
import { StudentBox } from 'pages/safsims-configuration/classArmProfile/styles';
import { createForm } from 'rc-form';
import { Fragment, useEffect, useState } from 'react';
import Media from 'react-media';
import { connect } from 'react-redux';
import {
  assignSkillRatingStart,
  fetchStudentCognitiveAssessmentStart,
} from 'redux/cognitve-skills/actions';
import {
  selectButtonLoading,
  selectIsFetching,
  selectSkillGroups,
  selectSkillRatings,
  selectStudentSkills,
} from 'redux/cognitve-skills/selectors';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { fetchAllTermsStart } from 'redux/invoice/actions';
import { selectAllTerms } from 'redux/invoice/selectors';
import { createStructuredSelector } from 'reselect';
import { getUrlParam, nameOrder } from 'utils/utils';
import { ResultBookLayout } from '../styles/result';
import useSkillGroupsGet from './hooks/useSkillGroupsGet';
import StudentList from './mobileView/studentListPanel';
import StudentResult from './studentResult';

type SelectedTermProp = {
  label: string;
  value: string;
  session_id: any;
  term_id: any;
};

const CognitiveAssessment = (props: any) => {
  const {
    allTerms,
    fetchAllTerms,
    currentTerm,

    skillGroups,
    formTeacherClasses,
    form,
    classMembers,
    skillRatings,
    studentSkills,
    fetchStudentCognitiveAssessment,
    isFetching,
    assignSkillRating,
    buttonLoading,
  } = props;

  const levelId = getUrlParam('level');

  useEffect(() => {
    fetchAllTerms();
  }, [fetchAllTerms]);

  const { getFieldProps } = form;

  const [levelSkills, setLevelSkills] = useState<SkillConfiguration[]>([]);
  const [levelRatings, setLevelRatings] = useState<SkillRatingDefinitionDto[]>([]);
  const [student, setStudent] = useState<any>(null);
  const [selectedTerm, setSelectedTerm] = useState<SelectedTermProp | undefined>(undefined);
  const [selectedGroup, setSelectedGroup] = useState<{ label: string; value: string } | undefined>(
    undefined,
  );

  const { loadingSkillsGroup, levelSkillGroups, levelSkillRatings } = useSkillGroupsGet({
    termId: currentTerm,
  });

  useEffect(() => {
    if (currentTerm) {
      const filteredTerm: any[] = allTerms.filter((term) => term.term_id === currentTerm);

      if (filteredTerm.length > 0) {
        const term = filteredTerm[0];
        const initSeletedTermValue = {
          label: `${term.school_term_definition?.term_definition.description ?? ''} ${
            term.session?.id ?? ''
          }`,
          value: `${term.session?.id ?? ''} ${term.term_id}`,
          session_id: term.session?.id ?? '',
          term_id: term.term_id,
        };
        setSelectedTerm(initSeletedTermValue);
      }
    }
  }, [allTerms, currentTerm]);

  useEffect(() => {
    if (levelId) {
      const filteredLevelSkills = levelSkillGroups?.filter((skillGroup) =>
        skillGroup?.class_levels?.find((level) => level?.class_level_id === levelId),
      );

      if (filteredLevelSkills.length > 0) {
        const skill = filteredLevelSkills[0];

        if (skill) {
          const initSeletedGroupValue = {
            label: skill.skill_group?.group_name as string,
            value: skill.skill_group?.id as string,
          };
          setSelectedGroup(initSeletedGroupValue);
        }
        setLevelSkills(filteredLevelSkills);
      }
    }
  }, [levelId, levelSkillGroups]);

  useEffect(() => {
    if (levelId) {
      const filteredLevelSkills = levelSkillRatings?.filter((rating) =>
        rating?.class_levels?.find((level) => level?.class_level_id === levelId),
      );

      if (filteredLevelSkills.length > 0) {
        const rating = filteredLevelSkills[0];

        if (rating?.skill_rating_definitions && rating?.skill_rating_definitions?.length > 0) {
          setLevelRatings(rating?.skill_rating_definitions);
        }
      }
    }
  }, [levelId, levelSkillGroups, levelSkillRatings]);

  const handleStudentSelect = (index, data) => {
    setStudent({ index, student: data });
  };

  const students = classMembers.map((classMember) => {
    return {
      id: classMember.student_dto.id,
      name: nameOrder({ data: classMember?.student_dto }),
      code: classMember?.student_dto?.student_id,
      photo: classMember?.student_dto?.profile_pic,
    };
  });

  const [listOfStudents, setListOfStudents] = useState(students);

  const search = (searchInput) => {
    if (!searchInput) {
      setListOfStudents(students);
      return;
    }

    const listNames = students.map((classMember) => classMember.name.toLowerCase());

    const matches = listNames.filter((name) => {
      return name.includes(searchInput.toLowerCase());
    });
    const searchedClassMember: any = [];
    matches.forEach((match) => {
      const searching = students.filter((item) => item.name.toLowerCase() === match)[0];
      searchedClassMember.push(searching);
    });

    setListOfStudents(searchedClassMember);
  };

  const nextCounter = () => {
    const len = students.length;
    const current = student.index;
    let index = current;
    index = current < len - 1 ? current + 1 : 0;

    setStudent({ index: index, student: students[index] });
    fetchStudentCognitiveAssessment({
      studentId: students[index].id,
      termId: selectedTerm?.term_id,
      skillGroupId: selectedGroup?.value,
    });
  };

  const handleFetchingStudentSkills = (index, elem) => {
    handleStudentSelect(index, elem);
    fetchStudentCognitiveAssessment({
      studentId: elem.id,
      termId: selectedTerm?.term_id,
      skillGroupId: selectedGroup?.value,
    });
  };

  const handleSelectedTerm = (e) => {
    setSelectedTerm(e);
    if (student) {
      fetchStudentCognitiveAssessment({
        studentId: student.student.id,
        termId: e.term_id,
        skillGroupId: selectedGroup?.value,
      });
    }
  };

  const handleSelectedGroup = (e) => {
    setSelectedGroup(e);
    if (student) {
      fetchStudentCognitiveAssessment({
        studentId: student.student.id,
        termId: selectedTerm?.term_id,
        skillGroupId: e.value,
      });
    }
  };

  return (
    <>
      {loadingSkillsGroup ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box>
          <Media query="(max-width: 480px)">
            {(matches) => {
              return matches ? (
                <StudentList
                  allTerms={allTerms}
                  levelSkills={levelSkills}
                  listOfStudents={listOfStudents}
                  search={search}
                  fetchStudentCognitiveAssessment={fetchStudentCognitiveAssessment}
                  skillGroups={skillGroups}
                  studentSkills={studentSkills}
                  skillRatings={levelRatings}
                  buttonLoading={buttonLoading}
                  formTeacherClasses={formTeacherClasses}
                  assignSkillRating={assignSkillRating}
                  isFetching={isFetching}
                  currentTerm={currentTerm}
                />
              ) : (
                <>
                  {levelSkills.length && levelRatings.length ? (
                    <Fragment>
                      <Box pad="10px 0 20px">
                        <Grid default="max-content auto max-content">
                          <Select
                            placeholder="Select term"
                            label={<Text size="10px">Term</Text>}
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
                          <div />
                          <Select
                            label={<Text size="10px">Skill Group</Text>}
                            options={levelSkills?.map((item) => {
                              return {
                                label: item?.skill_group?.group_name,
                                value: item?.skill_group?.id,
                              };
                            })}
                            {...getFieldProps('group', {
                              onChange: (e) => handleSelectedGroup(e),
                              initialValue: selectedGroup || {
                                label: 'Select skill group',
                                value: '',
                              },
                            })}
                          />
                        </Grid>
                      </Box>
                      <ResultBookLayout>
                        <div className="gb_area">
                          <div className="gb_leftpane">
                            <div className="gb_title">
                              <Text size="14px">Students</Text>
                            </div>
                            <div className="gb_search">
                              <Input
                                type="search"
                                block
                                placeholder="Search Students"
                                onKeyUp={(e) => search(e.target.value)}
                              />
                            </div>
                            <div className="gb_scroll">
                              {listOfStudents
                                .sort((a, b) => a.name.localeCompare(b.name))
                                .map((elem, index) => {
                                  return (
                                    <StudentBox
                                      name={elem.name}
                                      code={elem.code}
                                      photo={elem.photo}
                                      onClick={() => handleFetchingStudentSkills(index, elem)}
                                      active={student && student?.student.id === elem.id}
                                      pale
                                    />
                                  );
                                })}
                            </div>
                          </div>
                          <div className="gb_assess">
                            {student ? (
                              <StudentResult
                                student={student.student}
                                skillRatings={levelRatings}
                                next={nextCounter}
                                formTeacherClasses={formTeacherClasses}
                                isFetching={isFetching}
                                studentSkills={studentSkills}
                                assignSkillRating={assignSkillRating}
                                buttonLoading={buttonLoading}
                                termData={selectedTerm}
                              />
                            ) : (
                              <CustomEmptyState
                                image={StudentEmpty}
                                title="Select a Student"
                                info="Select a student from the list to the left to view and enter skill records"
                              />
                            )}
                          </div>
                        </div>
                      </ResultBookLayout>
                    </Fragment>
                  ) : (
                    <CustomEmptyState
                      image={EmptyStateImg}
                      title="No Skill configuration set for this class."
                    />
                  )}
                </>
              );
            }}
          </Media>
        </Box>
      )}
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  allTerms: selectAllTerms,
  currentTerm: selectCurrentTerm,
  skillGroups: selectSkillGroups,
  skillRatings: selectSkillRatings,
  studentSkills: selectStudentSkills,
  isFetching: selectIsFetching,
  buttonLoading: selectButtonLoading,
});

const mapDispatchToProps = (dispatch) => ({
  fetchAllTerms: () => dispatch(fetchAllTermsStart()),
  fetchStudentCognitiveAssessment: (data) => dispatch(fetchStudentCognitiveAssessmentStart(data)),
  assignSkillRating: (data) => dispatch(assignSkillRatingStart(data)),
});

export default createForm()(connect(mapStateToProps, mapDispatchToProps)(CognitiveAssessment));
