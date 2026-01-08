import { Box, Button, Input, Loader, Select, Tabs, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import {
  ClassInformationDto,
  ClassMemberDto,
  ResultGenerationConfigDto,
  TermCommentRequest,
} from 'generated';
import { StudentBox } from 'pages/safsims-configuration/classArmProfile/styles';
import useTemplateConfiguration from 'pages/safsims-configuration/classLevelProfile/hooks/useTemplateConfiguration';
import { Fragment, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchStudentResultDataStart } from 'redux/broadsheet/actions';
import { selectLoader, selectStudentData } from 'redux/broadsheet/selectors';
import {
  selectCurrentTerm,
  selectLoadingStudentComment,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { select_safsims_settings_fees } from 'redux/privileges/selectors';
import { selectCurrentStaffSupervisor } from 'redux/users/selectors';
import { nameOrder } from 'utils/utils';
import useTermComment from '../hooks/useTermComment';
import { ISubject } from '../interface';
import { ResultBookLayout } from '../styles/result';
import StudentList from './mobileView/studentListPanel';
import ResultApprovel from './resultApproval';
import StudentResult from './studentResult';
import SubjectTraitResult from './subjectTraitResult';

interface IProps {
  classMembers: ClassMemberDto[];
  classInfo?: ClassInformationDto;
  buttonLoading: boolean;
  currentUser: any;
  levelSubjects: ISubject[];
  getApproveResults: (data: any) => void;
  resultsApproval: boolean;
  approveResults: any;
  approveResultLoading: boolean;
  submitApprovalResults: (data: any) => void;
  gettingAssessment: boolean;
  studentResults: any;
  getStudentResults: (data: any) => void;
  formTeacherClasses: ClassInformationDto[];
  getStudentComments: (data: any) => void;
  addStudentComment: (data: any) => void;
  studentComments: any;
  headTeacher: boolean;
  noGradingFormat: boolean;
}

const Result = ({
  classInfo,
  buttonLoading,
  currentUser,
  levelSubjects,
  getApproveResults,
  approveResults,
  approveResultLoading,
  submitApprovalResults,
  studentResults,
  gettingAssessment,
  getStudentResults,
  getStudentComments,
  addStudentComment,
  studentComments,
  headTeacher,
  formTeacherClasses,
  resultsApproval,
  classMembers,
  noGradingFormat,
}: IProps) => {
  const dispatch = useDispatch();
  const [student, setStudent] = useState<any>(null);
  const [approveModal, setApproveModal] = useState(false);

  const { arm, class_level: classLevel, term } = classInfo || {};

  const feeSettings = useSelector(select_safsims_settings_fees);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const supervisor = useSelector(selectCurrentStaffSupervisor);
  const classSupervisor = supervisor?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );
  const { saveTermComment, deleteTermComment } = useTermComment({ student, classInfo });
  const students = useMemo(
    () =>
      classMembers.map((classMember) => {
        return {
          id: classMember.student_dto?.id,
          name: nameOrder({ data: classMember?.student_dto }),
          code: classMember?.student_dto?.student_id,
          photo: classMember?.student_dto?.profile_pic,
        };
      }),
    [classMembers],
  );

  const history = useNavigate();
  const currentTerm = useSelector(selectCurrentTerm);
  const loadingComments: boolean = useSelector(selectLoadingStudentComment);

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
    getStudentComments({
      termId: classInfo?.term?.term_id,
      studentId: students[index].id,
    });
  };

  const refetchStudentData = () => {
    getStudentComments({
      termId: classInfo?.term?.term_id,
      studentId: student?.student?.id,
    });
  };

  // ######    S T A R T    :   R E  S U L T    C O N F I G    L O  G I C
  type SelectResultConfigOption = {
    label?: string;
    value?: string;
    extra: ResultGenerationConfigDto;
  };

  const [selectedResultConfig, setSelectedResultConfig] = useState<SelectResultConfigOption>();

  const { configurations } = useTemplateConfiguration({
    level_id: classInfo?.class_level?.id,
    termId: classInfo?.term?.term_id,
  });

  const modiResultTemplateList = useMemo(() => {
    const list = configurations?.map((item) => ({
      label: item?.config_name,
      value: item?.id,
      extra: item,
    }));

    if (list[0]) {
      setSelectedResultConfig(list[0]);
    }

    return list;
  }, [configurations]);
  // ######   E N D    :   R E  S U L T    C O N F I G    L O  G I C

  //#########   S T A R T   :    H A N D L E    S T U D E N T    R E S U L T
  const resultData = useSelector(selectStudentData);
  const loadingResult = useSelector(selectLoader);

  useEffect(() => {
    if (student?.student?.id && classInfo?.term?.term_id && selectedResultConfig?.value) {
      dispatch(
        fetchStudentResultDataStart(
          student?.student?.id,
          classInfo?.term?.term_id,
          selectedResultConfig?.extra?.id,
          selectedResultConfig?.extra?.type === 'CUMULATIVE' ? true : false,
          selectedResultConfig?.extra?.trait_group?.id,
        ),
      );
    }
  }, [classInfo?.term?.term_id, dispatch, selectedResultConfig, student?.student?.id]);

  const handleStudentSelect = (index, data) => {
    setStudent({ index: index, student: data });
    getStudentComments({
      termId: classInfo?.term?.term_id,
      studentId: data.id,
    });
  };
  //#########  E N D   :    H A N D L E    S T U D E N T    R E S U L T

  // ######    S T A R T    :   C O M M E N T   L O G I C
  const handleResultComment = (
    comments: string,
    key: 'FORM_TEACHER_COMMENT' | 'PRINCIPAL_COMMENT',
  ) => {
    const existingStudentComment = studentComments?.length
      ? studentComments?.find(
          (item) =>
            item?.staff_comment_type === key &&
            item?.result_generation_config?.id === selectedResultConfig?.value,
        )
      : undefined;

    if (!!existingStudentComment && comments?.length < 1) {
      deleteTermComment({
        termCommentId: existingStudentComment?.id as string,
        commentor: "Class teacher's",
      });
    } else {
      const payload: TermCommentRequest = {
        student_id: student.student.id,
        staff_id: currentUser.id,
        term_id: classInfo?.term?.term_id as string,
        term_comment_type: 'END_OF_TERM',
        staff_comment_type: key,
        result_config_id: selectedResultConfig?.value as string,
        comments,
        ...(existingStudentComment ? { term_comment_id: existingStudentComment.id } : {}),
      };

      saveTermComment({ payload });
    }
  };
  // ######    E N D    :   C O M M E N T   L O G I C

  return (
    <div>
      <Tabs
        mode="segmented"
        highlightColor={Theme.PrimaryColor}
        color={Theme.PrimaryColor}
        labelColor={Theme.PrimaryColor}
        padContent="10px 0"
      >
        <div
          // @ts-ignore
          label="Assessment Scores"
          iconRight={<i className="saf-archive-book" style={{ fontSize: '16px' }} />}
          persist={false}
        >
          <Box>
            <Box pad="10px 0 20px">
              <Select
                label="Template"
                options={modiResultTemplateList}
                placeholder="Select Result Template"
                value={selectedResultConfig ?? null}
                onChange={(value) => setSelectedResultConfig(value)}
              />
            </Box>
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <StudentList
                    listOfStudents={listOfStudents}
                    search={search}
                    getStudentResults={getStudentResults}
                    getStudentComments={getStudentComments}
                    studentResults={resultData}
                    studentComments={studentComments}
                    loadingComments={loadingComments}
                    gettingAssessment={loadingResult}
                    addStudentComment={addStudentComment}
                    headTeacher={headTeacher}
                    formTeacherClasses={formTeacherClasses}
                    buttonLoading={buttonLoading}
                    student={student}
                    setStudent={setStudent}
                    resultConfig={selectedResultConfig?.extra}
                  />
                ) : (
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
                            ?.sort((a, b) => a.name.localeCompare(b.name))
                            .map((elem, index) => {
                              return (
                                <StudentBox
                                  name={elem.name}
                                  code={elem.code}
                                  key={elem.code}
                                  photo={elem.photo}
                                  onClick={() => handleStudentSelect(index, elem)}
                                  active={student && student?.student.id === elem.id}
                                  pale
                                />
                              );
                            })}
                        </div>
                      </div>
                      <div className="gb_assess">
                        {loadingResult ? (
                          <Box pad="250px 0">
                            <Loader color={Theme.PrimaryColor} section />
                          </Box>
                        ) : (
                          <>
                            {student ? (
                              <Fragment>
                                {resultData?.result?.term_results?.length > 0 ||
                                resultData?.term_result?.term_result?.subject_results?.length >
                                  0 ? (
                                  <StudentResult
                                    student={student.student}
                                    next={nextCounter}
                                    handleStudentCommentFormTeacher={(value) =>
                                      handleResultComment(value, 'FORM_TEACHER_COMMENT')
                                    }
                                    handleStudentCommentHeadTeacher={(value) =>
                                      handleResultComment(value, 'PRINCIPAL_COMMENT')
                                    }
                                    isFetching={loadingResult}
                                    buttonLoading={buttonLoading}
                                    studentResults={resultData}
                                    studentComments={studentComments}
                                    loadingComments={loadingComments}
                                    headTeacher={headTeacher}
                                    formTeacherClasses={formTeacherClasses}
                                    refetch={refetchStudentData}
                                    resultConfig={selectedResultConfig?.extra}
                                  />
                                ) : (
                                  <CustomEmptyState
                                    image={StudentEmpty}
                                    title="There are currently no records."
                                    action={
                                      noGradingFormat ? (
                                        <PermissionChecker permission={feeSettings}>
                                          <Box align="center">
                                            <Button
                                              onClick={() =>
                                                history(`/term-profile/${currentTerm}?activeTab=1`)
                                              }
                                            >
                                              Assign Grading Format
                                            </Button>
                                          </Box>
                                        </PermissionChecker>
                                      ) : null
                                    }
                                  />
                                )}
                              </Fragment>
                            ) : (
                              <CustomEmptyState
                                image={StudentEmpty}
                                title="Select a Student"
                                info="Select a student from the list to the left to view records"
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </ResultBookLayout>
                );
              }}
            </Media>

            {approveModal && classInfo ? (
              <ResultApprovel
                open={approveModal}
                levelSubjects={levelSubjects}
                getApproveResults={getApproveResults}
                approveResults={approveResults}
                approveResultLoading={approveResultLoading}
                classInfo={classInfo}
                submitApprovals={submitApprovalResults}
                buttonLoading={buttonLoading}
                close={() => setApproveModal(!approveModal)}
              />
            ) : null}
          </Box>
        </div>
        {basic_school_information_dto?.uses_subject_traits ? (
          <div
            // @ts-ignore
            label="Subject Trait Rating"
            iconRight={<i className="saf-autobrightness" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <SubjectTraitResult classMembers={classMembers} classInfo={classInfo} />{' '}
          </div>
        ) : null}
      </Tabs>
    </div>
  );
};

export default Result;
