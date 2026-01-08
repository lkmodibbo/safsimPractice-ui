import { Box, Button, Grid, Loader, PageTitle, Select, Tabs, Text } from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useTagManager from 'general-hooks/useTagManager';
import { ReportTemplateDto, ResultGenerationConfigDto, TermDto } from 'generated';
import moment from 'moment';
import { ResultBookLayout } from 'pages/safsims-configuration/classArmProfile/styles/result';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import Media from 'react-media';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { selectIsLoading } from 'redux/parent/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { removeDuplicates } from 'utils/utils';
import { CandidateBubble, ResultPaper, StyledFragment } from '../styles';
import StudentPerformance from './components/studentPerformance';
import StudentResult from './components/studentResult';
import TermviewMobile from './mobile-view/term-view';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Viewer, Worker } from '@react-pdf-viewer/core';
// eslint-disable-next-line import/no-extraneous-dependencies
import '@react-pdf-viewer/core/lib/styles/index.css';
import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useReportTemplateGet from 'general-hooks/useReportTemplateGet';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import { lighten } from 'polished';
import { CSAT_ID } from 'utils/constants';
import useGenerateAsposeReport from '../../broadsheet/broadsheets/hooks/useGenerateAsposeReport';
import ResultSummary from './components/resultSummary';
import SubjectTraitResult from './components/SubjectTraitResult';
import useFilteredConfig from './hooks/custom/useFilteredConfig ';
import useStudent from './hooks/custom/useStudent';
import useGeneralStudentResult from './hooks/useGeneralStudentResult';
import useResultViewConfig from './hooks/useResultViewConfig';
import ShareViaEmail from './ShareViaEmail';

type ResultReportProps = {
  config: ResultGenerationConfigDto;
  reportTemplate?: ReportTemplateDto;
  termId: string;
  student: any;
  openShare: () => void;
  termOrder: number;
  handlePreviousResult: () => void;
  isClassLevelView: boolean;
  includeUnapproved: boolean;
};

const ResultReport = ({
  config,
  reportTemplate,
  termId,
  student,
  openShare,
  termOrder,
  handlePreviousResult,
  isClassLevelView,
  includeUnapproved,
}: ResultReportProps) => {
  const studentId = student?.id;
  const level_id = student?.class_level_id;
  const armId = student?.arm_id;

  const isCumulative = config?.type === 'CUMULATIVE';
  const traitGroupId = config?.trait_group?.id;
  const isEarlyYears = config?.class_level?.early_years || null;
  const resultConfigId = config?.id;

  const reportTemplateId = reportTemplate?.id;

  const schoolInfo = useSelector(selectSchoolInfo);

  const isAspose = reportTemplate?.aspose;
  const {
    loadingResult,
    pdfURL,
    singleResult,
    singleCumulativeResult,
    setPdfURL,
    singleClassLevelResult,
    singleClassLevelCumulativeResult,
  } = useGenerateAsposeReport();
  const asposeResultURL = `https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`;

  useEffect(() => {
    if (isAspose) {
      if (isClassLevelView) {
        // When viewing class level result
        if (isCumulative) {
          singleClassLevelCumulativeResult(
            studentId,
            termId,
            resultConfigId,
            reportTemplateId,
            false,
          );
        } else {
          singleClassLevelResult(
            studentId,
            termId,
            resultConfigId,
            reportTemplateId,
            false,
            traitGroupId,
          );
        }
      } else {
        // When viewing class arm result
        if (isCumulative) {
          singleCumulativeResult(studentId, termId, resultConfigId, reportTemplateId, false);
        } else {
          singleResult(studentId, termId, resultConfigId, reportTemplateId, false, traitGroupId);
        }
      }
    } else {
      setPdfURL('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isAspose,
    isCumulative,
    studentId,
    termId,
    resultConfigId,
    reportTemplateId,
    traitGroupId,
    isClassLevelView,
  ]);

  const {
    loadingComment,
    loadingChildSkillResult,
    loadingTraitAssessment,
    loadingChildResult,
    loadingAttendanceSummary,
    loadingSubjectTrait,
    studentEotComment: studentComments,
    childSkillResult: studentSkillsResults,
    traitAssessment: parentChildTrait,
    childResult,
    attendanceSummary,
    subjectTrait,
    cumulativeResult,
  } = useGeneralStudentResult({
    isAspose,
    early_years: isEarlyYears,
    studentId,
    termId,
    traitGroupId,
    resultConfigId,
    classLevelId: level_id,
    armId,
    isCumulative,
    includeUnapproved,
    isClassLevelView,
  });

  const loadingAssessment =
    loadingComment ||
    loadingChildResult ||
    loadingChildSkillResult ||
    loadingTraitAssessment ||
    loadingAttendanceSummary ||
    loadingSubjectTrait ||
    loadingResult;

  const subjectTraitResult = useMemo(() => {
    const assessments = subjectTrait?.assessments?.find((item) => item?.student?.id === studentId);
    return assessments;
  }, [studentId, subjectTrait]);

  const allTraits = useMemo(() => {
    return parentChildTrait?.length
      ? removeDuplicates(
          parentChildTrait.map((child) => {
            return child?.trait_definition?.trait;
          }),
          'id',
        )
      : [];
  }, [parentChildTrait]);

  const childTraits = useMemo(() => {
    return allTraits?.map((trait) => {
      const matchingTrait = parentChildTrait.find(
        (parentTrait) => parentTrait?.trait_definition?.trait?.id === trait.id,
      );

      const subTraits = parentChildTrait
        .filter((parentTrait) => parentTrait?.trait_definition?.trait?.id === trait.id)
        .map((item) => ({
          comments: item.comments,
          id: item?.trait_definition?.id,
          rating: item?.trait_rating_definition?.rating,
          name: item?.trait_definition?.definition,
        }));

      const { group_comments, term } = matchingTrait || {};

      return {
        id: trait.id,
        name: trait.trait_name,
        comment: group_comments,
        session: term?.session?.name,
        term: term?.school_term_definition?.name,
        subTraits,
      };
    });
  }, [allTraits, parentChildTrait]);

  const templateResultURL = `/student-report?studentId=${studentId}&termId=${termId}&armId=${armId}&configId=${
    config?.id
  }&reportId=${reportTemplateId}${
    isCumulative ? `&cumulative=true` : ''
  }&traitGroupId=${traitGroupId}&includeUnapproved=${includeUnapproved}`;

  const { VisibleFeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied are you with using SAFSIMS?',
    stopAutoTimer: true,
  });

  return (
    <>
      <StyledFragment>
        <Grid margin="10px 0" pad="10px 0" default="max-content auto">
          <Box display="flex" style={{ alignItems: 'center' }}>
            <Box margin="0 10px 0 0">
              <i className="saf-book-1" style={{ fontSize: '20px' }} />
            </Box>
            <Text size="20px">{`Report for ${student ? student?.firstName : ''}`}</Text>
          </Box>
        </Grid>
      </StyledFragment>
      {loadingAssessment ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Fragment>
          {pdfURL ||
          childTraits.length ||
          childResult?.term_result ||
          cumulativeResult?.cumulative_result ? (
            <>
              <StyledFragment>
                <Box
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box align="left" />
                  <Box align="right">
                    {((isEarlyYears && childTraits?.length > 0) ||
                      childResult?.term_result?.result_approved ||
                      cumulativeResult?.cumulative_result?.result_approved) && (
                      <Button
                        iconLeft={<i className="saf-share" style={{ fontSize: '15px' }} />}
                        pale
                        color={Theme.PrimaryBorderColor}
                        onClick={() => openShare()}
                        spaceRight
                      >
                        Share
                      </Button>
                    )}
                    {isAspose && pdfURL ? (
                      <Button
                        iconLeft={<i className="saf-printer" style={{ fontSize: '15px' }} />}
                        style={{ marginRight: '-1px' }}
                        onClick={() => window.open(asposeResultURL, '_blank')}
                      >
                        Download Result
                      </Button>
                    ) : null}
                    {!isAspose &&
                      ((isEarlyYears && childTraits?.length > 0) ||
                        childResult?.term_result?.result_approved ||
                        cumulativeResult?.cumulative_result?.result_approved) && (
                        <Button
                          disabled={!resultConfigId || !termId}
                          onClick={() => window.open(templateResultURL, '_blank')}
                          iconLeft={<i className="saf-printer" style={{ fontSize: '15px' }} />}
                          style={{ marginRight: '-1px' }}
                        >
                          {' '}
                          View and Print result
                        </Button>
                      )}
                  </Box>
                </Box>
              </StyledFragment>
              {isAspose && (
                <>
                  {' '}
                  {pdfURL ? (
                    <div
                      style={{
                        width: '900px',
                        margin: '100px auto',
                      }}
                    >
                      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
                        <Viewer fileUrl={`https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`} />
                      </Worker>
                    </div>
                  ) : (
                    <>
                      <CustomEmptyState
                        image={StudentEmpty}
                        title="No Report Available"
                        info="This child has no report available for this term."
                      />
                      {(termOrder || 0) > 1 ? (
                        <Box align="center">
                          <Button onClick={handlePreviousResult}>
                            View Previous Term's Result
                          </Button>
                        </Box>
                      ) : null}
                    </>
                  )}{' '}
                </>
              )}

              {!isAspose && (
                <div>
                  {childTraits?.length ||
                  childResult?.term_result?.result_approved ||
                  cumulativeResult?.cumulative_result?.result_approved ? (
                    <ResultPaper id="report">
                      <Box pad="30px">
                        <Box className="school-info">
                          <Box className="school-info-left">
                            <img src={schoolInfo?.basic_school_information_dto?.logo} />
                            <Text>
                              {schoolInfo?.basic_school_information_dto?.address && (
                                <>
                                  {schoolInfo?.basic_school_information_dto?.address}
                                  <br />
                                </>
                              )}
                              {schoolInfo?.basic_school_information_dto?.state?.state_name && (
                                <>
                                  {schoolInfo?.basic_school_information_dto?.state?.state_name}
                                  <br />
                                </>
                              )}
                              {schoolInfo?.basic_school_information_dto?.phone_number && (
                                <>
                                  {schoolInfo?.basic_school_information_dto?.phone_number}
                                  <br />
                                </>
                              )}
                              {schoolInfo?.basic_school_information_dto?.email &&
                                schoolInfo?.basic_school_information_dto?.email}
                            </Text>
                          </Box>
                          <Box className="school-info-right">
                            <Text>Date:</Text>
                            <Text bold block>
                              {moment(new Date()).format('Do MMM YYYY')}
                            </Text>
                          </Box>
                        </Box>
                      </Box>
                      <div className={isEarlyYears ? 'paper' : 'paper-alt'}>
                        <div className={isEarlyYears ? 'paper-details' : 'paper-alt-details'}>
                          <ResultSummary
                            student={student}
                            traitResult={childTraits}
                            childResult={childResult}
                            cumulativeResult={cumulativeResult}
                            resultConfig={config}
                            isCumulative={isCumulative}
                          />
                        </div>

                        {isEarlyYears === true ? (
                          <ResultBookLayout pale>
                            <StudentPerformance
                              attendanceSummary={attendanceSummary}
                              studentSkillsResults={studentSkillsResults}
                              studentComments={studentComments}
                              student={student}
                              childTraits={childTraits}
                            />
                          </ResultBookLayout>
                        ) : (
                          <>
                            {config?.has_subject_scores && (
                              <StudentResult
                                studentSkillsResults={studentSkillsResults}
                                attendanceSummary={attendanceSummary}
                                childResult={childResult}
                                studentComments={studentComments}
                                isCumulative={isCumulative}
                                cumulativeResult={cumulativeResult}
                                resultConfig={config}
                              />
                            )}
                            {config?.has_subject_traits &&
                              subjectTraitResult?.subject_scores?.length && (
                                <Box margin="30px 0 0 0">
                                  <SubjectTraitResult assessments={subjectTraitResult} />
                                </Box>
                              )}
                          </>
                        )}

                        <p id="result_footer">
                          <Text style={{ opacity: 0.6 }}>
                            Note: This is a performance report to monitor the progress of the child,
                            end of term report may contain some of these scores and other measuring
                            indexes.
                          </Text>
                        </p>
                        <VisibleFeedbackModal />
                      </div>
                    </ResultPaper>
                  ) : (
                    <>
                      <CustomEmptyState
                        image={StudentEmpty}
                        title="No Report Available"
                        info="This child has no report available for this term."
                      />
                      {(termOrder || 0) > 1 ? (
                        <Box align="center">
                          <Button onClick={handlePreviousResult}>
                            View Previous Term's Result
                          </Button>
                        </Box>
                      ) : null}
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <CustomEmptyState
                image={StudentEmpty}
                title="No Report Available"
                info="This child has no report available for this term."
              />
              {(termOrder || 0) > 1 ? (
                <Box align="center">
                  <Button onClick={handlePreviousResult}>View Previous Term's Result</Button>
                </Box>
              ) : null}
            </>
          )}
        </Fragment>
      )}
    </>
  );
};

const ContentToggle = styled.div`
  padding: 5px;
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${lighten(0.25, Theme.PrimaryGrey)};
  width: auto;
  display: inline-flex;
  flex-grow: 1;

  & div {
    background: transparent;
    text-align: center;
    padding: 10px 5px;
    min-width: 100px;
    cursor: pointer;
    &.active {
      background-color: #fff;
      padding: 10px 5px;
      border-radius: ${Theme.SecondaryRadius};
    }
  }
`;

type StudentResultsProps = {
  defaultTerm?: TermDto;
};

export const StudentResultsComponent = (props: StudentResultsProps) => {
  const currentUser: any = useSelector(selectCurrentUser);

  const [student, setStudent, students] = useStudent();

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
    loading: loadingTerm,
  } = useGroupTermsBySessions({});

  const studentId = student?.id;
  const termId = selectedTerm?.value?.term_id;

  // ##### S T A R T   :   P A R E N T   R E S U L T   V I E W   C O N F I G
  const [currentResultView, setCurrentResultView] = useState<'CLASS_ARM' | 'CLASS_LEVEL'>(
    'CLASS_ARM',
  );
  const { loadingFetch, resultViewConfig, fetchResultViewConfig } = useResultViewConfig();
  const onFetchResultConfig = useCallback(
    async (termId: string) => {
      const { success, response } = await fetchResultViewConfig({ termId });
      if (success) {
        if (response?.type === 'CLASS_LEVEL') {
          setCurrentResultView('CLASS_LEVEL');
        }
      }
    },
    [fetchResultViewConfig],
  );
  useEffect(() => {
    if (termId) {
      onFetchResultConfig(termId);
    }
  }, [termId, onFetchResultConfig]);
  // ##### E N D   :   P A R E N T   R E S U L T   V I E W   C O N F I G

  const { templateLoading, templates } = useReportTemplateGet();

  const { loadingStudent, studentInfo } = useStudentInfoByTermGet({
    studentId: studentId,
    termId: termId,
  });

  const level_id = studentInfo?.class_level_id ?? '';

  const { configurations, filteredConfig, setFilteredConfig, configLoading } = useFilteredConfig({
    level_id,
    studentId,
    termId,
  });

  const [openShareResultModal, setOpenShareResultModal] = useState<boolean>(false);

  const isLoading = useSelector(selectIsLoading);

  const { submitPushEvent } = useTagManager();
  useEffect(() => {
    if (currentUser?.parent_id) {
      submitPushEvent('parentResultView', 'PARENT');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const termOrder: number = useMemo(() => {
    return selectedTerm?.value?.school_term_definition?.definition_order as number;
  }, [selectedTerm?.value?.school_term_definition?.definition_order]);

  const handlePreviousResult = () => {
    const previousTerm = groupedTermsBySessions[selectedTerm?.value?.session?.id || '']?.reduce(
      (prev: TermDto | undefined, current: TermDto) => {
        const currentOrder = current?.school_term_definition?.definition_order as number;
        const prevOrder = prev?.school_term_definition?.definition_order as number;
        const selectedTermOrder = termOrder;

        if (
          prevOrder === undefined ||
          (currentOrder > prevOrder && currentOrder < selectedTermOrder)
        ) {
          return current;
        }

        return prev;
      },
      undefined,
    );

    const prevTermValue = {
      label: previousTerm?.school_term_definition?.name as string,
      value: previousTerm as TermDto,
    };

    setSelectedTerm(prevTermValue);
  };

  const modiConfigList = useMemo(
    () => configurations?.filter((config) => config?.visible_to_parents) ?? [],
    [configurations],
  );

  return (
    <>
      <Media query="(max-width: 480px)">
        {(matches) => {
          return matches ? (
            <TermviewMobile students={students} isLoading={isLoading} />
          ) : (
            <Box pad="30px 36px">
              <StyledFragment>
                <PageTitle>
                  {' '}
                  <Text bold title="Student Results" size={Theme.H6}>
                    Student Results
                  </Text>{' '}
                </PageTitle>
              </StyledFragment>
              {isLoading ? (
                <Box pad="150px 0">
                  <Loader color={Theme.PrimaryColor} section />
                </Box>
              ) : (
                <Fragment>
                  {students?.length ? (
                    <Fragment>
                      <Box>
                        {students?.map((elem) => {
                          return (
                            <CandidateBubble
                              key={elem.name}
                              src={elem.photo}
                              label={elem.name}
                              size={50}
                              onClick={() => {
                                setStudent(elem);
                              }}
                              active={student?.id === elem.id}
                            />
                          );
                        })}
                      </Box>

                      <Box maxWidth="1200px" margin="40px 0 0">
                        <Grid default="repeat(5, 1fr)">
                          <Box margin="20px 0">
                            <Select
                              label="Session"
                              spaceTop
                              spaceBottom
                              value={sessionValue}
                              options={Object.keys(groupedTermsBySessions).map((item) => ({
                                label: item,
                                value: groupedTermsBySessions[item],
                              }))}
                              onChange={(e) => {
                                setSessionValue(e);
                                setSelectTermOptions(e.value);
                              }}
                              style={{ width: '100%' }}
                            />
                          </Box>
                          <Box margin="20px 0">
                            <Select
                              label="Term"
                              spaceTop
                              spaceBottom
                              value={selectedTerm}
                              options={selectTermOptions?.map((item) => ({
                                label: item?.school_term_definition?.name,
                                value: item,
                              }))}
                              onChange={(e) => {
                                setSelectedTerm(e);
                              }}
                              style={{ width: '100%' }}
                            />
                          </Box>
                        </Grid>

                        {resultViewConfig?.type === 'CLASS_ARM_AND_CLASS_LEVEL' && (
                          <Box
                            pad="10px 0 20px"
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <Box>
                              <ContentToggle>
                                <div
                                  onClick={() => setCurrentResultView('CLASS_ARM')}
                                  className={currentResultView === 'CLASS_ARM' ? 'active' : ''}
                                >
                                  <Text size="11px">Class Arm </Text>
                                </div>
                                <div
                                  onClick={() => setCurrentResultView('CLASS_LEVEL')}
                                  className={currentResultView === 'CLASS_LEVEL' ? 'active' : ''}
                                >
                                  <Text size="11px">Class Level</Text>
                                </div>
                              </ContentToggle>
                            </Box>
                          </Box>
                        )}

                        {configLoading || templateLoading || loadingStudent ? (
                          <Box pad="150px 0">
                            <Loader color={Theme.PrimaryColor} section />
                          </Box>
                        ) : (
                          <>
                            {modiConfigList?.length ? (
                              <Tabs
                                mode="segmented"
                                highlightColor={Theme.PrimaryColor}
                                color={Theme.PrimaryColor}
                                labelColor={Theme.PrimaryColor}
                                padContent="10px 0"
                              >
                                {modiConfigList?.map((config) => {
                                  return (
                                    <div
                                      key={config?.id}
                                      // @ts-ignore
                                      label={config?.config_name}
                                      tabClick={() => setFilteredConfig(config)}
                                      persist={false}
                                    >
                                      {filteredConfig?.id === config?.id && (
                                        <ResultReport
                                          config={config}
                                          reportTemplate={templates?.find(
                                            (item) => item?.id === config?.report_template_id,
                                          )}
                                          student={student}
                                          termId={termId}
                                          openShare={() => setOpenShareResultModal(true)}
                                          termOrder={termOrder}
                                          handlePreviousResult={handlePreviousResult}
                                          isClassLevelView={currentResultView === 'CLASS_LEVEL'}
                                          includeUnapproved={false}
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </Tabs>
                            ) : (
                              <CustomEmptyState
                                image={StudentEmpty}
                                title="No Report Available"
                                info="This child has no report available for this term."
                              />
                            )}
                          </>
                        )}
                      </Box>
                    </Fragment>
                  ) : (
                    <CustomEmptyState
                      image={StudentEmpty}
                      title="You have no registered Ward"
                      info="Contact the school admin for further details"
                    />
                  )}
                </Fragment>
              )}
            </Box>
          );
        }}
      </Media>
      {openShareResultModal ? (
        <ShareViaEmail
          open={openShareResultModal}
          onClose={() => setOpenShareResultModal(false)}
          parent_id={currentUser?.parent_id}
          term_id={termId}
        />
      ) : null}
    </>
  );
};

export default StudentResultsComponent;
