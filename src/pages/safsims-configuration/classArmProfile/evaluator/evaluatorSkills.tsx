import { Box, Grid, Input, Select, Text } from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { SkillConfiguration } from 'generated';
import { StudentBox } from 'pages/safsims-configuration/classArmProfile/styles';
import { createForm } from 'rc-form';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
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
import { SelectOptionType } from 'utils/types';
import { getUrlParam, nameOrder } from 'utils/utils';
import useSkillGroupsGet from '../cognitive/hooks/useSkillGroupsGet';
import StudentList from '../cognitive/mobileView/studentListPanel';
import { useEvaluatorSkills } from '../hooks/useEvaluator';
import { ResultBookLayout } from '../styles/result';
import EvaluatorStudentResult from './evaluatorStudentResult';

const EvaluatorSkills = (props: any) => {
  const {
    allTerms,
    fetchAllTerms,
    currentTerm,
    form,
    classMembers,
    isFetching,
    buttonLoading,
    roleOptions,
  } = props;

  useEffect(() => {
    fetchAllTerms();
  }, [fetchAllTerms]);

  const { getFieldProps } = form;

  const filteredTerm = allTerms.filter((term) => term.term_id === currentTerm)[0];

  const { levelSkillGroups, levelSkillRatings } = useSkillGroupsGet({ termId: currentTerm });

  const [selectedRole, setSelectedRole] = useState<SelectOptionType>(null);
  useEffect(() => {
    if (roleOptions?.length > 0) {
      setSelectedRole(roleOptions[0]);
    }
  }, [roleOptions]);

  const {
    loadingFetch,
    loadingSave,
    postEvaluatorSkills,
    getEvaluatorSkills,
    evaluatorAssessment,
  } = useEvaluatorSkills();

  const levelId = getUrlParam('level');
  const [levelSkills, setLevelSkills] = useState<SkillConfiguration[]>([]);

  const [student, setStudent] = useState<any>(null);
  const [selectedTerm, setSelectedTerm] = useState({
    label: `${filteredTerm.school_term_definition?.term_definition.description} ${filteredTerm.session?.id}`,
    value: `${filteredTerm.session?.id} ${filteredTerm.term_id}`,
    session_id: filteredTerm.session?.id,
    term_id: filteredTerm.term_id,
  });

  const [selectedGroup, setSelectedGroup] = useState<SelectOptionType>(null);

  useEffect(() => {
    if (levelSkillGroups?.length) {
      const list = levelSkillGroups?.filter((skillGroup) =>
        skillGroup?.class_levels?.find((level) => level?.class_level_id === levelId),
      );
      setLevelSkills(list);
      if (list?.length) {
        setSelectedGroup({
          label: list[0]?.skill_group?.group_name ?? '',
          value: list[0]?.skill_group?.id,
        });
      }
    }
  }, [levelId, levelSkillGroups]);

  const selectedLevelSkillRatings = useMemo(
    () =>
      levelSkillRatings?.find(
        (lsk) => lsk?.class_levels?.find((cl) => cl?.class_level_id === levelId)?.class_level_id,
      )?.skill_rating_definitions ?? [],
    [levelSkillRatings, levelId],
  );

  const handleStudentSelect = (index, data) => {
    setStudent({ index, student: data });
  };

  const students = classMembers
    .map((classMember) => {
      return {
        id: classMember.student_dto.id,
        name: nameOrder({ data: classMember?.student_dto }),
        code: classMember?.student_dto?.student_id,
        photo: classMember?.student_dto?.profile_pic,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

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
  };

  const fetchStudentCognitiveAssessment = useCallback(
    async (payload: { studentId: string; termId: string; skillGroupId?: string | undefined }) => {
      const data = {
        evaluatorRoleId: selectedRole?.value,
        studentId: payload?.studentId,
        termId: payload?.termId,
        skillGroupId: payload?.skillGroupId,
      };
      if (data?.evaluatorRoleId && data?.studentId && data?.termId && data?.skillGroupId) {
        await getEvaluatorSkills(data);
      }
    },
    [getEvaluatorSkills, selectedRole?.value],
  );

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
    selectedRole?.value,
    selectedTerm.term_id,
    student?.student?.id,
  ]);

  const handleFetchingStudentSkills = (index, elem) => {
    handleStudentSelect(index, elem);
  };

  const handleSelectedTerm = (e) => {
    setSelectedTerm(e);
  };

  const handleSelectedGroup = (e) => {
    setSelectedGroup(e);
  };

  const assignSkillRating = useCallback(
    async (data) => {
      const payload = {
        student_id: data?.student_id,
        term_id: data?.term_id,
        evaluator_role_id: selectedRole?.value,
        skill_assessments: data?.skill_assessments,
      };
      await postEvaluatorSkills(payload);
    },
    [postEvaluatorSkills, selectedRole?.value],
  );

  return (
    <Box>
      <Box pad="10px 0" display="flex" alignItems="center">
        <Text style={{ margin: 'auto 10px auto 0' }}>Assessing as a </Text>{' '}
        <Select
          options={roleOptions}
          value={selectedRole}
          onChange={(elem) => setSelectedRole(elem)}
        />
      </Box>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <StudentList
              allTerms={allTerms}
              levelSkills={levelSkills}
              listOfStudents={listOfStudents}
              search={search}
              fetchStudentCognitiveAssessment={fetchStudentCognitiveAssessment}
              studentSkills={evaluatorAssessment}
              skillRatings={selectedLevelSkillRatings}
              buttonLoading={buttonLoading}
              formTeacherClasses={roleOptions} // TODO: add list of classes evaluator has access to.
              assignSkillRating={assignSkillRating}
              isFetching={loadingFetch || isFetching}
              currentTerm={currentTerm}
              evaluatorPermission={true}
            />
          ) : (
            <>
              {levelSkills.length && selectedLevelSkillRatings.length && levelSkills?.length ? (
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
                        placeholder="Select skill group"
                        label={<Text size="10px">Skill Group</Text>}
                        options={levelSkills?.map((item) => {
                          return {
                            label: item?.skill_group?.group_name,
                            value: item?.skill_group?.id,
                          };
                        })}
                        {...getFieldProps('group', {
                          onChange: (e) => handleSelectedGroup(e),
                          initialValue: selectedGroup,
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
                          {listOfStudents?.map((elem, index) => {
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
                          <EvaluatorStudentResult
                            student={student.student}
                            skillRatings={selectedLevelSkillRatings}
                            next={nextCounter}
                            isFetching={loadingFetch || isFetching}
                            studentSkills={evaluatorAssessment}
                            assignSkillRating={assignSkillRating}
                            buttonLoading={loadingSave}
                            termData={selectedTerm}
                            permission={roleOptions?.length > 0} // TODO: Confirm if the user is an evaluator for this class arm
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

export default createForm()(connect(mapStateToProps, mapDispatchToProps)(EvaluatorSkills));
