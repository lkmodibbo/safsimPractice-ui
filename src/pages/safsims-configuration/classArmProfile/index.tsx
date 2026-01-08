import { Box, Grid, Loader, PageTitle, Tabs, Text } from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import BannerCard from 'components/BannerCard';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { Fragment, memo, useEffect, useState } from 'react';
import Media from 'react-media';
import { connect, useSelector } from 'react-redux';
import {
  addStudentCommentStart,
  deleteArmStart,
  editArmStart,
  fetchClassInformationByArmIDStart,
  fetchClassLevelStart,
  getApproveResultsStart,
  getClassLevelTraitsStart,
  getSessionStart,
  getStudentCommentsStart,
  getStudentResultsStart,
  getStudentTraitAssessmentStart,
  getTermStart,
  handleArmDataAction,
  handleCreateArmAction,
  handleDeleteArmModalAction,
  handleEditArmAction,
  resetModalAction,
  saveStudentTraitAssessmentStart,
  submitApprovalResultsStart,
} from 'redux/configuration/actions';
import {
  selectApproveResults,
  selectArm,
  selectButtonLoading,
  selectClassInfo,
  selectClassLevelTraits,
  selectClassLevelTraitsRating,
  selectClassLevelsList,
  selectClassPopulation,
  selectCurrentStudentAssessment,
  selectDataLoading,
  selectDeleteArmModal,
  selectEditArm,
  selectGetApproveResultLoading,
  selectGettingAssessment,
  selectModal,
  selectNoGradingFormat,
  selectParentChildTrait,
  selectPath,
  selectSessionsInfo,
  selectStudentComments,
  selectStudentResults,
  selectTermInfo,
  selectTraits,
} from 'redux/configuration/selector';
import { fetchAllStudentStart } from 'redux/student/action';
import { selectLevelSubjects } from 'redux/subjects/selectors';
import { createStructuredSelector } from 'reselect';
import CreateArm from '../modals/createArmModal';
import DeleteArmModal from '../modals/deleteArmModal';
import RollCall from './attendance';
import CognitiveAssessment from './cognitive';
import FormTeacher from './formTeacher';
import Reports from './reports';
import Result from './results';
import ClassStudents from './students';
import Subjects from './subjects';
import TraitList from './traits/list';
import TraitResult from './traits/results';

import useClassMembersFetch from 'general-hooks/useClassMembersFetch';
import { selectModules } from 'redux/plans/selectors';
import {
  select_safsims_classes_assign_form_teacher,
  select_safsims_headteacher_exclusive,
  select_safsims_results_approval,
  select_safsims_subjects_assign_subject_teacher,
} from 'redux/privileges/selectors';
import {
  selectCurrentStaffClassView,
  selectCurrentStaffEvaluatorRoles,
  selectCurrentUser,
  selectFormTeacherClasses,
} from 'redux/users/selectors';
import { getUrlParam, subscriptionFeatures } from 'utils/utils';
import { IClassArmProfileProps } from './interface';

import useClassInformationGet from 'general-hooks/useClassInformationGet';
import usePermissions from 'general-hooks/usePermissions';
import useSchoolType from 'general-hooks/useSchoolType';
import { SubscriptionCheckWrapper } from 'pages/plans/HigherPlanRequired';
import { fetchAllTermsStart } from 'redux/invoice/actions';
import { PRIVILEGES } from 'utils/privileges';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import AcademicProfileAssessment from './academicProfile/AcademicProfileAssessment';
import { EvaluatorAssessment } from './evaluator/evaluatorAssessment';
import EvaluatorRoleAssignment from './evaluator/index';
import ExamReady from './examReady/ExamReady';
import useClassSubjectsGet from './hooks/useClassSubjectsGet';
import useClassArmRolePermission from './hooks/useRolePermissions';
import MonthlyReportTab from './monthlyReport/MonthlyReportTab';
import StudentSubjectProjection from './projection';
import TimeTable from './timetable';

const ClassArmProfile = memo(function ClassArmProfile({
  getAllStudents,
  // classInfo,
  deleteArmModal,
  handleDeleteArmModal,
  resetModal,
  buttonLoading,
  deleteArm,
  handleArmData,
  handleCreateModal,
  modal,
  editArmEffect,
  editArm,
  fetchTerm,
  getSessions,
  sessionsInfo,
  termInfo,
  classLevelsList,
  fetchClassLevel,
  path,
  dataLoading,
  classLevelTraits,
  classLevelTraitsRating,
  gettingAssessment,
  currentStudentAssessment,
  fetchClassInformationByArmID,
  getStudentTraitAssessment,
  saveStudentTraitAssessment,
  traits,
  studentTrait,
  studentComments,
  getStudentComments,
  addStudentComment,
  currentUser,
  getApproveResults,
  approveResults,
  fetchAllTerms,
  approveResultLoading,
  submitApprovalResults,
  // fetchLevelsAssessmentsStart,
  studentResults,
  getStudentResults,
  formTeacherClasses,
  assignSubjectTeacher,
  // headTeacher,
  resultsApproval,
  assingFormTeacher,
  modules,
  noGradingFormat,
  getClassLevelTraits,
}: IClassArmProfileProps) {
  const armId = getUrlParam('arm') || '';
  const levelId = getUrlParam('level') || '';
  const termId = getUrlParam('term') || '';
  const sessionId = getUrlParam('session') || '';
  const activeTab = getUrlParam('activeTab') || '';

  const { permissions } = useClassArmRolePermission();

  const {
    subjects,
    refetchSubjects,
    loading: loadingSubjects,
  } = useClassSubjectsGet({
    classLevelId: levelId,
    armId,
    termId,
  });

  const levelSubjects = subjects as any;

  const { classInfo, loading: loadingClassInfo } = useClassInformationGet({
    classLevelId: levelId,
    armId,
    termId,
  });

  const { arm, class_level: classLevel, term } = classInfo || {};
  const { session, school_term_definition } = term || {};
  const [refetch, setRefetch] = useState<number>(0);

  const {
    classMembers,
    loading,
    refetch: refetchClassMembers,
  } = useClassMembersFetch({
    armId,
    termId,
    classLevelId: levelId,
    autoFetch: true,
  });

  useEffect(() => {
    getSessions();
    fetchClassLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isProjection, isScoreAssessment, isAcademicProfileActive, isExamReadyActive } =
    useSchoolType();

  const handleDelete = () => {
    handleArmData(classInfo);
    handleDeleteArmModal(!deleteArmModal);
  };

  const createArmsProps = {
    buttonLoading,
    editArm,
    editArmEffect,
    classLevelsList,
    sessionsInfo,
    termInfo,
  };

  const traitListProps = {
    classLevelTraits,
    classLevelTraitsRating,
    classMembers,
    classInfo,
    gettingAssessment,
    currentStudentAssessment,
    getStudentTraitAssessment,
    saveStudentTraitAssessment,
    getClassLevelTraits,
    buttonLoading,
    traits,
    levelId,
    armId,
    termId,
  };

  const { checkPermission } = usePermissions();

  const headTeacher = checkPermission(PRIVILEGES.HEAD_TEACHER_COMMENT);

  const traitResultProps = {
    classMembers,
    gettingAssessment,
    getStudentTraitAssessment,
    studentTrait,
    classInfo,
    studentComments,
    buttonLoading,
    getStudentComments,
    addStudentComment,
    currentUser,
    headTeacher: headTeacher || permissions.isAdmin || permissions.isSupervisor,
    formTeacherClasses,
    levelId,
    armId,
    termId,
  };

  const resultProps = {
    classMembers,
    classInfo,
    buttonLoading,
    currentUser,
    levelSubjects,
    getApproveResults,
    approveResults,
    approveResultLoading,
    submitApprovalResults,
    gettingAssessment,
    studentResults,
    getStudentResults,
    getStudentComments,
    addStudentComment,
    studentComments,
    headTeacher: headTeacher || permissions.isAdmin || permissions.isSupervisor,
    formTeacherClasses,
    resultsApproval,
    noGradingFormat,
  };

  const selectedModules = modules?.modules
    ?.filter((item) => item.selected === true)
    .map((item) => item.name);

  const academics = selectedModules?.find((item) => item === 'ACADEMICS');

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  // Check the Evaluator Roles per class arm
  const [roleOptions, setRoleOptions] = useState<SelectOptionType[]>([]);
  const evaluatorRoles = useSelector(selectCurrentStaffEvaluatorRoles);
  useEffect(() => {
    if (classInfo?.term?.term_id && classInfo?.arm?.id && classInfo?.class_level?.id) {
      const roles = evaluatorRoles
        ?.filter((item) => {
          if (
            item?.class_information?.class_level?.id === classInfo?.class_level?.id &&
            item?.class_information?.arm?.id === classInfo?.arm?.id &&
            item?.class_information.term?.term_id === classInfo?.term?.term_id
          ) {
            return true;
          } else {
            return false;
          }
        })
        .map((item) => ({
          label: item?.evaluator_role,
          value: item?.evaluator_role_id,
          extra: item,
        }));
      setRoleOptions(roles);
    }
  }, [classInfo?.arm?.id, classInfo?.class_level?.id, classInfo?.term?.term_id, evaluatorRoles]);

  return (
    <Box pad={padding}>
      <PageTitle>
        <Media queries={{ mobile: '(max-width: 768px)' }}>
          {(matches) =>
            matches.mobile ? (
              <div style={{ lineHeight: 1.2 }}>
                <Text bold size={Theme.H6} style={{ margin: 0, display: 'block' }}>
                  Class Arm
                </Text>
                <Text bold size={Theme.H6} style={{ margin: 0, display: 'block' }}>
                  Details
                </Text>
              </div>
            ) : (
              <Text bold title="Class Arm Details" size={Theme.H6}>
                Class Arm Details
              </Text>
            )
          }
        </Media>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/${path}`, text: 'Back' }]}
        last={`${classLevel?.short_name || ''} ${arm?.name || ''}`}
      />

      {dataLoading || loading || loadingClassInfo ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Fragment>
          <Box>
            <BannerCard pad="20px 30px">
              <Grid default="max-content auto">
                <Box>
                  <Box>
                    <Box margin="6px 0 0 0">
                      <Text
                        block
                        bold
                        size="38px"
                        color="#FFF"
                        style={{ margin: '12px 20px 6px 0' }}
                      >
                        {`${classLevel?.short_name || ''} ${arm?.name === '.' ? '' : arm?.name}`}
                      </Text>
                      <Text
                        block
                        size="18px"
                        color="rgba(255,255,255, 0.7)"
                        style={{ margin: '6px 20px 6px 0' }}
                      >
                        {`${classLevel?.name}`}
                      </Text>
                      <Text
                        block
                        size="12px"
                        color="rgb(255,255,255)"
                        style={{ margin: '12px 20px 6px 0' }}
                      >
                        {classInfo && term ? `${school_term_definition?.name} ${session?.id}` : ''}
                      </Text>
                    </Box>
                  </Box>
                </Box>
                <Box />
              </Grid>
            </BannerCard>
          </Box>
          <Box margin="30px 0 20px">
            <Tabs padContent="30px 0 0 0" activeTab={activeTab ? Number(activeTab) : 0}>
              {permissions.canViewClassMembers ? (
                <div
                  // @ts-ignore
                  label="Class Members"
                  persist={false}
                >
                  <ClassStudents
                    classMembers={classMembers}
                    refetchClassMembers={refetchClassMembers}
                    levelSubjects={levelSubjects}
                    academics={academics || ''}
                    loadingClassMembers={loading}
                  />
                </div>
              ) : null}

              {permissions.canViewTraits && classLevel?.early_years === null ? (
                <div
                  // @ts-ignore
                  label={'Traits'}
                  disabled={academics ? false : true}
                  persist={false}
                >
                  {classInfo && (
                    <TraitList {...traitListProps} formTeacherClasses={formTeacherClasses} />
                  )}
                </div>
              ) : null}

              {permissions.canViewEarlyYears ? (
                <div
                  // @ts-ignore
                  label={classLevel?.early_years === true ? 'Early Years' : 'Subjects'}
                  disabled={academics ? false : true}
                  persist={false}
                >
                  {classLevel?.early_years === true ? (
                    <TraitList {...traitListProps} formTeacherClasses={formTeacherClasses} />
                  ) : (
                    <Subjects
                      assignSubjectTeacher={assignSubjectTeacher}
                      levelSubjects={levelSubjects}
                      classMembers={classMembers}
                      refetchSubjects={refetchSubjects}
                      classInfo={classInfo}
                    />
                  )}
                </div>
              ) : null}

              {permissions.canUsesProjection &&
              (permissions.canViewProjection || classLevel?.early_years !== false) ? (
                <div
                  // @ts-ignore
                  label={'Projection'}
                  disabled={academics ? false : true}
                  persist={false}
                >
                  <StudentSubjectProjection />
                </div>
              ) : null}

              {isScoreAssessment &&
              permissions.canViewTraitResults &&
              classLevel?.early_years === null ? (
                <div
                  // @ts-ignore
                  label="Trait Results"
                  disabled={academics ? false : true}
                  persist={false}
                >
                  {classInfo && <TraitResult {...traitResultProps} />}
                </div>
              ) : null}

              {isScoreAssessment && permissions.canViewResults ? (
                <div
                  // @ts-ignore
                  label="Results"
                  disabled={academics ? false : true}
                  persist={false}
                >
                  <SubscriptionCheckWrapper code={subscriptionFeatures?.RESULT_MANAGEMENT.code}>
                    <>
                      {classLevel?.early_years === true ? (
                        <Fragment>
                          {classMembers.length ? (
                            <TraitResult {...traitResultProps} />
                          ) : (
                            <CustomEmptyState
                              image={EmptyStateImg}
                              title="There are currently no records."
                            />
                          )}
                        </Fragment>
                      ) : (
                        <Fragment>
                          {classMembers.length ? (
                            <Result {...resultProps} />
                          ) : (
                            <CustomEmptyState
                              image={EmptyStateImg}
                              title="There are currently no records."
                            />
                          )}
                        </Fragment>
                      )}
                    </>
                  </SubscriptionCheckWrapper>
                </div>
              ) : null}

              {(isProjection || isAcademicProfileActive) && permissions.canViewResults ? (
                <Box label="Monthly Report" persist={false}>
                  <MonthlyReportTab />
                </Box>
              ) : null}

              {isAcademicProfileActive ? (
                <Box label="Academic Profile" persist={false}>
                  <AcademicProfileAssessment classMembers={classMembers} classLevel={classLevel} />
                </Box>
              ) : null}

              {isProjection && !isExamReadyActive ? (
                <Box label="Exam Readiness" persist={false}>
                  <ExamReady
                    classSubjects={subjects}
                    loadingSubjects={loadingSubjects}
                    formTeacherClasses={formTeacherClasses}
                  />
                </Box>
              ) : null}

              {isScoreAssessment ? (
                <div
                  // @ts-ignore
                  label="Skills"
                  disabled={academics ? false : true}
                  persist={false}
                >
                  {classMembers.length ? (
                    <CognitiveAssessment
                      formTeacherClasses={formTeacherClasses}
                      classMembers={classMembers}
                    />
                  ) : (
                    <CustomEmptyState
                      image={EmptyStateImg}
                      title="There are currently no records."
                    />
                  )}
                </div>
              ) : null}

              {permissions.canViewAttendance ? (
                <div
                  // @ts-ignore
                  label="Attendance"
                  className="attendance_tab"
                  disabled={academics ? false : true}
                  persist={false}
                >
                  <Tabs
                    // padContent="30px 0 0 0"
                    mode="segmented"
                    highlightColor={Theme.PrimaryColor}
                    color={Theme.PrimaryColor}
                    labelColor={Theme.PrimaryColor}
                    padContent="5px 0"
                  >
                    <div
                      // @ts-ignore
                      label="Take Attendance"
                      persist={false}
                    >
                      <SubscriptionCheckWrapper code={subscriptionFeatures?.ATTENDANCE.code}>
                        {classMembers.length ? (
                          <RollCall />
                        ) : (
                          <CustomEmptyState
                            image={EmptyStateImg}
                            title="There are currently no class members."
                          />
                        )}
                      </SubscriptionCheckWrapper>
                    </div>
                    <div
                      // @ts-ignore
                      label="Summary Report"
                      persist={false}
                    >
                      <SubscriptionCheckWrapper code={subscriptionFeatures?.ATTENDANCE.code}>
                        <Reports />
                      </SubscriptionCheckWrapper>
                    </div>
                  </Tabs>
                </div>
              ) : null}

              {!classInfo?.class_level?.early_years && (
                <div
                  // @ts-ignore
                  label="Timetable"
                  persist={false}
                >
                  <TimeTable />
                </div>
              )}

              {isScoreAssessment && permissions.canViewEvaluator ? (
                <div
                  // @ts-ignore
                  label="Evaluator"
                  persist={false}
                >
                  {classMembers.length ? (
                    <div>
                      {classInfo?.term?.term_id ? (
                        <EvaluatorAssessment
                          classMembers={classMembers}
                          classInfo={classInfo}
                          roleOptions={roleOptions}
                        />
                      ) : (
                        ''
                      )}
                    </div>
                  ) : (
                    <CustomEmptyState
                      image={EmptyStateImg}
                      title="There are currently no records."
                    />
                  )}
                </div>
              ) : null}

              {isScoreAssessment && permissions.canViewEvaluatorRoles ? (
                <div
                  // @ts-ignore
                  label="Evaluator Roles"
                  persist={false}
                >
                  {classInfo?.term?.term_id ? (
                    <EvaluatorRoleAssignment classInfo={classInfo} />
                  ) : (
                    ''
                  )}
                </div>
              ) : null}

              <div
                // @ts-ignore
                label="Form Teacher"
                style={{
                  top: 0,
                  marginRight: '-100%',
                  justifySelf: 'flex-end',
                }}
                persist={false}
              >
                <FormTeacher
                  assingFormTeacher={assingFormTeacher}
                  levelSubjects={levelSubjects}
                  armId={armId}
                  levelId={levelId}
                  termId={termId}
                />
              </div>
            </Tabs>
          </Box>
          <DeleteArmModal
            open={deleteArmModal}
            close={() => handleDeleteArmModal(false)}
            data={classInfo}
            deleteClassArm={() =>
              deleteArm(classLevel!.id!, term!.term_id!, session!.id!, arm!.id!)
            }
            buttonLoading={buttonLoading}
            resetModal={resetModal}
          />

          <CreateArm
            open={modal}
            resetModal={resetModal}
            close={() => handleCreateModal(false)}
            classArmData={classInfo}
            {...createArmsProps}
          />
        </Fragment>
      )}
    </Box>
  );
});

const mapStateToProps = createStructuredSelector({
  classPopulation: selectClassPopulation,
  classInfo: selectClassInfo,
  deleteArmModal: selectDeleteArmModal,
  buttonLoading: selectButtonLoading,
  arm: selectArm,
  modal: selectModal,
  sessionsInfo: selectSessionsInfo,
  termInfo: selectTermInfo,
  classLevelsList: selectClassLevelsList,
  editArm: selectEditArm,
  path: selectPath,
  dataLoading: selectDataLoading,
  levelSubjects: selectLevelSubjects,
  classLevelTraits: selectClassLevelTraits,
  classLevelTraitsRating: selectClassLevelTraitsRating,
  gettingAssessment: selectGettingAssessment,
  currentStudentAssessment: selectCurrentStudentAssessment,
  traits: selectTraits,
  studentTrait: selectParentChildTrait,
  studentComments: selectStudentComments,
  currentUser: selectCurrentUser,
  approveResults: selectApproveResults,
  approveResultLoading: selectGetApproveResultLoading,
  studentResults: selectStudentResults,
  currentStaffClassView: selectCurrentStaffClassView,
  formTeacherClasses: selectFormTeacherClasses,
  assignSubjectTeacher: select_safsims_subjects_assign_subject_teacher,
  headTeacher: select_safsims_headteacher_exclusive,
  resultsApproval: select_safsims_results_approval,
  assingFormTeacher: select_safsims_classes_assign_form_teacher,
  modules: selectModules,
  noGradingFormat: selectNoGradingFormat,
});

const mapDispatchToProps = (dispatch) => ({
  getAllStudents: (data) => dispatch(fetchAllStudentStart(data)),
  handleDeleteArmModal: (deleteArmModal) => dispatch(handleDeleteArmModalAction(deleteArmModal)),
  resetModal: () => dispatch(resetModalAction()),
  deleteArm: (classLevelId, termId, sessionId, armId) =>
    dispatch(deleteArmStart({ classLevelId, termId, sessionId, armId })),
  handleArmData: (classArmData) => dispatch(handleArmDataAction(classArmData)),
  handleCreateModal: (modal) => dispatch(handleCreateArmAction(modal)),
  editArmEffect: (data) => dispatch(editArmStart(data)),
  handleEditArm: (classArmData) => dispatch(handleEditArmAction(classArmData)),
  getSessions: () => dispatch(getSessionStart()),
  fetchTerm: () => dispatch(getTermStart()),
  fetchClassLevel: () => dispatch(fetchClassLevelStart()),
  fetchAllTerms: () => dispatch(fetchAllTermsStart()),
  getStudentTraitAssessment: (data) => dispatch(getStudentTraitAssessmentStart(data)),
  saveStudentTraitAssessment: (data) => dispatch(saveStudentTraitAssessmentStart(data)),
  getStudentComments: (data) => dispatch(getStudentCommentsStart(data)),
  addStudentComment: (data) => dispatch(addStudentCommentStart(data)),
  getApproveResults: (data) => dispatch(getApproveResultsStart(data)),
  submitApprovalResults: (data) => dispatch(submitApprovalResultsStart(data)),
  fetchClassInformationByArmID: (data, path) =>
    dispatch(fetchClassInformationByArmIDStart(data, path)),
  // fetchLevelsAssessmentsStart: (data) => dispatch(fetchLevelsAssessmentsStart(data)),
  getStudentResults: (data) => dispatch(getStudentResultsStart(data)),
  getClassLevelTraits: (data) => dispatch(getClassLevelTraitsStart(data)),
});

export default connect(mapStateToProps, mapDispatchToProps)(ClassArmProfile);
