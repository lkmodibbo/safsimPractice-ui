import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  PageTitle,
  ProgressBar,
  RadialProgress,
  Select,
  Spacer,
  StatusIndicator,
  Text,
} from '@flexisaf/flexibull2';
import StudentEmpty from 'assets/student.svg';
import { CustomEmptyState } from 'components/EmptyState';
import TraitGroup from 'components/traitCollapsible';
import { Theme } from 'config/theme';
import qs from 'query-string';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';

import { selectStudentData } from 'redux/broadsheet/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import { SelectOptionType } from 'utils/types';
import ShareViaEmail from '../ShareViaEmail';
import useGenerateAsposeReport from './../../../broadsheet/broadsheets/hooks/useGenerateAsposeReport';
import ExtraActions from './modals/extras';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Viewer, Worker } from '@react-pdf-viewer/core';
// eslint-disable-next-line import/no-extraneous-dependencies
import '@react-pdf-viewer/core/lib/styles/index.css';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import useReportTemplateGet from 'general-hooks/useReportTemplateGet';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import { ResultGenerationConfigDto, TermDto } from 'generated';
import ResultTemplateBuilder from 'pages/broadsheet/broadsheets/resultTemplatebuilder';
import { ResultBookLayout } from 'pages/safsims-configuration/classArmProfile/styles/result';
import { lighten } from 'polished';
import Media from 'react-media';
import { fetchStudentResultDataStart } from 'redux/broadsheet/actions';
import { selectCurrentStudent } from 'redux/parent/selectors';
import { removeDuplicates } from 'utils/utils';
import SubjectTraitResult from '../components/SubjectTraitResult';
import StudentPerformance from '../components/studentPerformance';
import useFilteredConfig from '../hooks/custom/useFilteredConfig ';
import useGeneralStudentResult from '../hooks/useGeneralStudentResult';
import useResultViewConfig from '../hooks/useResultViewConfig';

const PrintResult = styled.div`
  display: none;

  @media print {
    display: block;
  }
`;
const ResultDiv = styled.div`
  @media print {
    display: none;
  }
`;

const TabButtonsWrapper = styled.div<{ active: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const BtnTab = styled(Button)<{ active: boolean }>`
  outline: none;
  box-shadow: none;
  padding: 6px 10px;
  background-color: ${(props) => (props.active ? Theme.PrimaryColor : Theme.PrimaryWhite)};
  color: ${(props) => (props.active ? Theme.PrimaryWhite : Theme.PrimaryColor)};
  border-radius: 16px;
  border: ${(props) => (props.active ? 'none' : `1px solid ${Theme.PrimaryColor}`)};
`;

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

const TabButtons = ({
  configurations,
  onSelected,
}: {
  configurations: ResultGenerationConfigDto[];
  onSelected: (value: ResultGenerationConfigDto) => void;
}) => {
  const [selectedConfig, setSelectedConfig] = useState<ResultGenerationConfigDto | undefined>(
    undefined,
  );

  useEffect(() => {
    if (configurations.length > 0) {
      setSelectedConfig(configurations[0]);
    }
  }, [configurations]);

  const handleSelectConfig = (value: ResultGenerationConfigDto) => {
    setSelectedConfig(value);
    onSelected(value);
  };

  return (
    <TabButtonsWrapper>
      {configurations.length > 0
        ? configurations.map((config) => (
            <BtnTab
              onClick={() => handleSelectConfig(config)}
              active={selectedConfig?.id === config.id}
            >
              {config?.config_name}
            </BtnTab>
          ))
        : null}
    </TabButtonsWrapper>
  );
};

const SingleStudentResultView = () => {
  const history = useNavigate();

  const currentUser = useSelector(selectCurrentUser);
  const currentStudent = useSelector(selectCurrentStudent);
  const studentPayload = useSelector(selectStudentData);

  const [extras, setExtras] = useState<boolean>(false);
  const [expand, setExpand] = useState<boolean>(true);
  const [charts, setCharts] = useState<boolean>(false);

  const [openShareResultModal, setOpenShareResultModal] = useState<boolean>(false);
  const { studentId: student_id, term } = qs.parse(location.search);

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

  const {
    loadingResult,
    pdfURL,
    singleResult,
    singleCumulativeResult,
    singleClassLevelCumulativeResult,
    singleClassLevelResult,
  } = useGenerateAsposeReport();
  const [termValue, setTermValue] = useState<SelectOptionType>(selectedTerm);

  const { templateLoading, templates } = useReportTemplateGet();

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
    if (selectedTerm?.value?.term_id) {
      onFetchResultConfig(selectedTerm?.value?.term_id);
    }
  }, [selectedTerm?.value?.term_id, onFetchResultConfig]);
  // ##### E N D   :   P A R E N T   R E S U L T   V I E W   C O N F I G

  const { loadingStudent, studentInfo } = useStudentInfoByTermGet({
    termId: selectedTerm?.value?.term_id,
    studentId: (student_id as string) ?? '',
  });
  const studentId = studentInfo?.id;
  const armId = studentInfo?.arm_id;
  const level_id = studentInfo?.class_level_id ?? '';

  const { configurations, filteredConfig, setFilteredConfig, configLoading } = useFilteredConfig({
    level_id,
    studentId: studentId ?? '',
    termId: termValue?.value?.term_id,
  });

  const reportTemplate = templates?.find(
    (report) => report.id === filteredConfig?.report_template_id,
  );
  const isCumulative: boolean = useMemo(
    () => (filteredConfig?.type === 'CUMULATIVE' ? true : false),
    [filteredConfig?.type],
  );
  const isAspose = reportTemplate?.aspose;
  const early_years = studentInfo?.early_years;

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
    early_years: early_years ?? false,
    studentId: studentId ?? '',
    termId: termValue?.value?.term_id,
    traitGroupId: filteredConfig?.trait_group?.id,
    resultConfigId: filteredConfig?.id,
    classLevelId: level_id,
    armId: armId ?? '',
    isCumulative,
    isClassLevelView: currentResultView === 'CLASS_LEVEL' ? true : false,
  });

  const loadingAssessment =
    loadingComment ||
    loadingChildResult ||
    loadingChildSkillResult ||
    loadingTraitAssessment ||
    loadingAttendanceSummary ||
    loadingSubjectTrait ||
    loadingResult ||
    loadingFetch;

  const parentVisibleConfig = useMemo(
    () => configurations.filter((config) => config?.visible_to_parents),
    [configurations],
  );

  const subjectTraitResult = useMemo(() => {
    const assessments = subjectTrait?.assessments?.find((item) => item?.student?.id === studentId);
    return assessments;
  }, [studentId, subjectTrait]);

  const allTraits = useMemo(() => {
    return parentChildTrait.length
      ? removeDuplicates(
          parentChildTrait?.map((child) => child?.trait_definition?.trait),
          'id',
        )
      : [];
  }, [parentChildTrait]);

  const childTraits = useMemo(() => {
    return allTraits.map((trait) => {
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

  const classTeacherComment = useMemo(() => {
    return studentComments.length
      ? studentComments.filter((item) => item.staff_comment_type === 'FORM_TEACHER_COMMENT')
      : [];
  }, [studentComments]);

  const principalComment = useMemo(() => {
    return studentComments.length
      ? studentComments.filter((item) => item.staff_comment_type === 'PRINCIPAL_COMMENT')
      : [];
  }, [studentComments]);

  const handlePreviousResult = () => {
    const previousTerm = groupedTermsBySessions[selectedTerm?.value?.session?.id || ''].reduce(
      (prev: TermDto | undefined, current: TermDto) => {
        const currentOrder = current?.school_term_definition?.definition_order as number;
        const prevOrder = prev?.school_term_definition?.definition_order as number;
        const selectedTermOrder = selectedTerm?.value?.school_term_definition
          ?.definition_order as number;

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
      value: previousTerm as any,
    };

    setSelectedTerm(prevTermValue);
    setTermValue(prevTermValue);
  };

  const handleOpenShareModal = (bool: boolean) => setOpenShareResultModal(bool);

  useEffect(() => {
    if (studentInfo.id && selectedTerm?.value && filteredConfig?.id) {
      if (isAspose) {
        if (currentResultView === 'CLASS_LEVEL') {
          // When viewing class level result
          if (isCumulative) {
            singleClassLevelCumulativeResult(
              studentId,
              selectedTerm?.value?.term_id,
              filteredConfig?.id,
              filteredConfig?.report_template_id,
              false,
            );
          } else {
            singleClassLevelResult(
              studentId,
              selectedTerm?.value?.term_id,
              filteredConfig?.id,
              filteredConfig?.report_template_id,
              false,
              filteredConfig?.trait_group?.id,
            );
          }
        } else {
          // When viewing class arm result
          if (isCumulative) {
            singleCumulativeResult(
              studentId,
              selectedTerm?.value?.term_id,
              filteredConfig?.id,
              filteredConfig?.report_template_id,
              false,
            );
          } else {
            singleResult(
              studentId,
              selectedTerm?.value?.term_id,
              filteredConfig?.id,
              filteredConfig?.report_template_id,
              false,
              filteredConfig?.trait_group?.id,
            );
          }
        }
      } else {
        // handleStudenAssessment();
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredConfig, selectedTerm, isAspose, currentResultView, isCumulative]);

  let html_template: any = '';
  if (!isAspose && reportTemplate?.id) {
    html_template = (
      <ResultTemplateBuilder
        studentPayload={studentPayload}
        reportTemplate={reportTemplate}
        isCumulative={isCumulative ? true : false}
      />
    );
  }

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  const dispatch = useDispatch();

  useEffect(() => {
    if (filteredConfig?.id) {
      dispatch(
        fetchStudentResultDataStart(
          studentId,
          selectedTerm?.value?.term_id,
          filteredConfig?.id,
          isCumulative,
          filteredConfig?.trait_group?.id,
        ),
      );
    }
  }, [dispatch, selectedTerm, filteredConfig, isCumulative, studentId]);

  return (
    <>
      <ResultDiv>
        <Box pad="0 0 80px 0">
          <PageTitle>
            {' '}
            <Text bold size={Theme.H6}>
              Result
            </Text>{' '}
          </PageTitle>

          <Box
            background="#ECECEC"
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
          >
            <Box pad="20px 10px">
              <Grid sm=" max-content auto auto" alignItems="center">
                <Box
                  pad="0 10px 0 0"
                  align="center"
                  onClick={() => history(-1)}
                  style={{
                    borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                    cursor: 'pointer',
                  }}
                >
                  <i className="saf-arrow-left" /> Back
                </Box>
                <Box style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar round size="30px" src={currentStudent.photo} name={currentStudent.name} />
                  <Text style={{ marginLeft: '5px' }}>{currentStudent.name}</Text>
                </Box>
                <Box align="right">
                  <Button
                    pale
                    color="rgba(0, 0, 0, 0)"
                    fontColor={Theme.PrimaryFontColor}
                    icon={<i className="saf-setting-4" style={{ fontSize: '16px' }} />}
                    onClick={() => setExtras(!extras)}
                  />
                </Box>
              </Grid>
            </Box>
          </Box>
          <Box
            pad="20px"
            display="flex"
            style={{
              borderBottom: `1px dashed ${Theme.PrimaryBorderColor}`,
              alignItems: 'center',
            }}
          >
            <Box width="90%">
              <Text style={{ marginBottom: '5px' }} block>
                Term
              </Text>
              <Text>
                <i className="saf-calendar-1" /> {selectedTerm?.label} - {sessionValue?.label}
              </Text>
            </Box>
            {expand ? (
              <Box
                pad="8px"
                background={Theme.PrimaryFade}
                style={{
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderRadius: Theme.PrimaryRadius,
                }}
                onClick={() => setExpand(!expand)}
              >
                <i className="saf-arrow-down-1" />
              </Box>
            ) : (
              <Box
                pad="8px"
                background={Theme.PrimaryFade}
                style={{
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                  borderRadius: Theme.PrimaryRadius,
                }}
                onClick={() => setExpand(!expand)}
              >
                <i className="saf-arrow-up-2" />
              </Box>
            )}
          </Box>
          {expand ? null : (
            <Box margin="20px">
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
                  setTermValue(null);
                  setSelectTermOptions(e.value);
                }}
                style={{ width: '100%' }}
              />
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
                  setTermValue(e);
                }}
                style={{ width: '100%' }}
              />
            </Box>
          )}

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

          <Box margin="20px">
            <Box margin="0 0 30px 0" display="flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
              <TabButtons
                configurations={parentVisibleConfig}
                onSelected={(config) => setFilteredConfig(config)}
              />
              <Media query="(max-width: 480px)">
                {(matches) => (
                  <>
                    {isAspose && pdfURL ? (
                      <Button
                        iconLeft={<i className="saf-printer" style={{ fontSize: '15px' }} />}
                        style={{
                          backgroundColor: 'black',
                          width: matches ? '100%' : 'auto',
                        }}
                        onClick={() =>
                          window.open(
                            `https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`,
                            '_blank',
                          )
                        }
                      >
                        Download Result
                      </Button>
                    ) : null}
                    {!isAspose &&
                      ((early_years && childTraits?.length > 0) ||
                        childResult?.term_result?.result_approved ||
                        cumulativeResult?.cumulative_result?.result_approved) && (
                        <Button
                          disabled={!filteredConfig?.id || !termValue?.value?.term_id}
                          onClick={handlePrint()}
                          iconLeft={<i className="saf-printer" style={{ fontSize: '15px' }} />}
                          style={{ marginRight: '-1px' }}
                        >
                          Download Result
                        </Button>
                      )}
                  </>
                )}
              </Media>
            </Box>

            {loadingAssessment || loadingTerm || loadingStudent ? (
              <Box pad="150px 0">
                <Loader color={Theme.PrimaryColor} section />
              </Box>
            ) : (
              <>
                {isAspose ? (
                  <>
                    {pdfURL ? (
                      <div
                        style={{
                          marginTop: '30px',
                        }}
                      >
                        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
                          <Viewer
                            fileUrl={`https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`}
                          />
                        </Worker>
                      </div>
                    ) : (
                      <>
                        <CustomEmptyState
                          image={StudentEmpty}
                          title="No Report Available"
                          info="This child has no report available for this term."
                        />
                        {(selectedTerm?.value?.school_term_definition?.definition_order || 0) >
                        1 ? (
                          <Box align="center">
                            <Button onClick={handlePreviousResult}>
                              View Previous Term's Result
                            </Button>
                          </Box>
                        ) : null}
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {(childTraits?.length ||
                      childResult?.term_result?.result_approved ||
                      (isCumulative && cumulativeResult?.cumulative_result?.result_approved)) &&
                    (filteredConfig?.has_subject_scores || filteredConfig?.has_subject_traits) ? (
                      <>
                        {early_years ? (
                          <ResultBookLayout pale>
                            <StudentPerformance
                              attendanceSummary={attendanceSummary}
                              studentSkillsResults={studentSkillsResults}
                              studentComments={studentComments}
                              student={currentStudent}
                              childTraits={childTraits}
                            />
                          </ResultBookLayout>
                        ) : (
                          <>
                            {/* Result analysis */}
                            <Box
                              background="#fff"
                              style={{
                                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                              }}
                            >
                              <Box display="flex" style={{ alignItems: 'center' }}>
                                <Box
                                  pad="15px 20px"
                                  width="60%"
                                  style={{
                                    borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                                  }}
                                >
                                  <Text uppercase block size="10px">
                                    {' '}
                                    Final Grade{' '}
                                  </Text>
                                  <Spacer space={5} />
                                  <Text bold size="14px">
                                    {isCumulative
                                      ? cumulativeResult?.cumulative_result?.result?.grade
                                      : childResult?.term_result?.result?.grade}
                                  </Text>
                                </Box>
                                <Box pad="15px 20px" width="40%">
                                  <Text uppercase block size="10px">
                                    {' '}
                                    NO. in class{' '}
                                  </Text>
                                  <Spacer space={5} />
                                  <Text size="14px">
                                    {' '}
                                    {isCumulative
                                      ? cumulativeResult?.cumulative_result?.result?.out_of
                                      : childResult?.term_result?.result?.out_of}{' '}
                                  </Text>
                                </Box>
                              </Box>
                              {filteredConfig?.has_subject_scores && (
                                <>
                                  {charts ? (
                                    <Box
                                      pad="20px"
                                      style={{
                                        borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                      }}
                                    >
                                      <Box width="100%">
                                        <Box
                                          display="flex"
                                          margin="0 0 15px 0"
                                          style={{ alignItems: 'center' }}
                                        >
                                          <Box width="50%">
                                            <Text uppercase size="10px">
                                              {' '}
                                              Lowest Average{' '}
                                            </Text>
                                          </Box>
                                          <Box width="50%" align="right">
                                            <Text bold size="13px">
                                              {' '}
                                              {isCumulative
                                                ? cumulativeResult?.cumulative_result?.result
                                                    ?.lowest_score
                                                : childResult?.term_result?.result?.lowest_score}
                                              %{' '}
                                            </Text>
                                          </Box>
                                        </Box>
                                        <ProgressBar
                                          value={
                                            isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.lowest_score
                                              : childResult?.term_result?.result?.lowest_score
                                          }
                                          color={Theme.PrimaryYellow}
                                          height="5px"
                                        />
                                      </Box>
                                      <Box width="100%" margin="10px 0 0">
                                        <Box
                                          display="flex"
                                          margin="0 0 15px 0"
                                          style={{ alignItems: 'center' }}
                                        >
                                          <Box width="50%">
                                            <Text uppercase size="10px">
                                              {' '}
                                              Highest Average{' '}
                                            </Text>
                                          </Box>
                                          <Box width="50%" align="right">
                                            <Text bold size="13px">
                                              {' '}
                                              {isCumulative
                                                ? cumulativeResult?.cumulative_result?.result
                                                    ?.highest_score
                                                : childResult?.term_result?.result?.highest_score}
                                              %{' '}
                                            </Text>
                                          </Box>
                                        </Box>
                                        <ProgressBar
                                          value={
                                            isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.highest_score
                                              : childResult?.term_result?.result?.highest_score
                                          }
                                          color={Theme.PrimaryGreen}
                                          height="5px"
                                        />
                                      </Box>
                                      <Box width="100%" margin="10px 0 0">
                                        <Box
                                          display="flex"
                                          margin="0 0 15px 0"
                                          style={{ alignItems: 'center' }}
                                        >
                                          <Box width="50%">
                                            <Text uppercase size="10px">
                                              {' '}
                                              Class Average{' '}
                                            </Text>
                                          </Box>
                                          <Box width="50%" align="right">
                                            <Text bold size="13px">
                                              {' '}
                                              {isCumulative
                                                ? cumulativeResult?.cumulative_result?.result
                                                    ?.average_score
                                                : childResult?.term_result?.result?.average_score}
                                              %{' '}
                                            </Text>
                                          </Box>
                                        </Box>
                                        <ProgressBar
                                          value={
                                            isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.average_score
                                              : childResult?.term_result?.result?.average_score
                                          }
                                          color="#BE7EFC"
                                          height="5px"
                                        />
                                      </Box>
                                      <Box width="100%" margin="10px 0 0">
                                        <Box
                                          display="flex"
                                          margin="0 0 15px 0"
                                          style={{ alignItems: 'center' }}
                                        >
                                          <Box width="50%">
                                            <Text uppercase size="10px">
                                              {' '}
                                              Final Average{' '}
                                            </Text>
                                          </Box>
                                          <Box width="50%" align="right">
                                            <Text bold size="13px">
                                              {' '}
                                              {isCumulative
                                                ? cumulativeResult?.cumulative_result?.result
                                                    ?.final_average
                                                : childResult?.term_result?.result?.final_average}
                                              %{' '}
                                            </Text>
                                          </Box>
                                        </Box>
                                        <ProgressBar
                                          value={
                                            isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.final_average
                                              : childResult?.term_result?.result?.final_average
                                          }
                                          color="#0066F5"
                                          height="5px"
                                        />
                                      </Box>
                                    </Box>
                                  ) : (
                                    <>
                                      <Box
                                        display="flex"
                                        style={{
                                          alignItems: 'center',
                                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                        }}
                                      >
                                        <Box
                                          pad="15px 10px 15px 20px"
                                          width="30%"
                                          style={{
                                            borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                                          }}
                                        >
                                          <Text uppercase block size="10px">
                                            {' '}
                                            Class Average{' '}
                                          </Text>
                                          <Spacer space={5} />
                                          <Text size="14px">
                                            {' '}
                                            {isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.average_score
                                              : childResult?.term_result?.result
                                                  ?.average_score}{' '}
                                          </Text>
                                        </Box>
                                        <Box
                                          pad="15px 10px 15px 10px"
                                          width="30%"
                                          style={{
                                            borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                                          }}
                                        >
                                          <Text uppercase block size="10px">
                                            {' '}
                                            Highest Average{' '}
                                          </Text>
                                          <Spacer space={5} />
                                          <Text size="14px">
                                            {' '}
                                            {isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.highest_score
                                              : childResult?.term_result?.result?.highest_score}
                                          </Text>
                                        </Box>
                                        <Box pad="15px 10px 15px 10px" width="30%">
                                          <Text uppercase block size="10px">
                                            {' '}
                                            Lowest Average{' '}
                                          </Text>
                                          <Spacer space={5} />
                                          <Text size="14px">
                                            {' '}
                                            {isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.lowest_score
                                              : childResult?.term_result?.result?.lowest_score}{' '}
                                          </Text>
                                        </Box>
                                      </Box>
                                      <Box
                                        display="flex"
                                        style={{
                                          alignItems: 'center',
                                          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                        }}
                                      >
                                        <Box pad="15px 10px 15px 20px">
                                          <Text uppercase block size="10px">
                                            {' '}
                                            Final Average{' '}
                                          </Text>
                                          <Spacer space={5} />
                                          <Text size="14px">
                                            {' '}
                                            {isCumulative
                                              ? cumulativeResult?.cumulative_result?.result
                                                  ?.final_average
                                              : childResult?.term_result?.result
                                                  ?.final_average}{' '}
                                          </Text>
                                        </Box>
                                      </Box>
                                    </>
                                  )}
                                </>
                              )}
                            </Box>
                            {filteredConfig?.has_subject_scores && (
                              <>
                                {/* Subject assessment */}
                                <Box background="#FFF">
                                  <Box
                                    pad="20px"
                                    margin="0 0 15px 0"
                                    background={Theme.PrimaryBackground}
                                  >
                                    <Text>Subject assessment</Text>
                                  </Box>
                                  {!isCumulative &&
                                    childResult?.term_result?.subject_results?.map((subject) => (
                                      <Box pad="5px 20px">
                                        <TraitGroup
                                          margin="0"
                                          bodyBgColor="#fafafa"
                                          title={<Text>{subject.subject_name}</Text>}
                                          extras={
                                            <StatusIndicator
                                              label={subject?.result?.final_average}
                                              color={Theme.PrimaryGreen}
                                            />
                                          }
                                        >
                                          {charts ? (
                                            <Box display="flex" style={{ alignItems: 'center' }}>
                                              <Box width="50%">
                                                {subject?.assessment_results?.map((item) => (
                                                  <Box margin="10px 0">
                                                    <Text uppercase size="11px">
                                                      {item?.result?.assessment_name}
                                                    </Text>
                                                    <Box pad="10px 0">
                                                      <Text bold size="14px">
                                                        {item?.result?.score}
                                                      </Text>
                                                    </Box>
                                                  </Box>
                                                ))}
                                              </Box>
                                              <Box width="50%" align="right">
                                                <RadialProgress
                                                  size={70}
                                                  thickness={5}
                                                  value={subject?.result?.final_average}
                                                  color={Theme.PrimaryGreen}
                                                />
                                              </Box>
                                            </Box>
                                          ) : (
                                            <Box
                                              pad="1px"
                                              display="flex"
                                              style={{
                                                border: `1px solid ${Theme.PrimaryBorderColor}`,
                                                borderRadius: Theme.SecondaryRadius,
                                                flexWrap: 'wrap',
                                              }}
                                            >
                                              {subject?.assessment_results?.map((item) => (
                                                <Box
                                                  width="33.3%"
                                                  style={{
                                                    borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                                                  }}
                                                >
                                                  <Box
                                                    align="center"
                                                    pad="10px"
                                                    background={Theme.PrimaryFade}
                                                    style={{
                                                      borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                                    }}
                                                  >
                                                    <Text>{item?.result?.assessment_name}</Text>
                                                  </Box>
                                                  <Box align="center" pad="10px">
                                                    <Text>{item?.result?.score}</Text>
                                                  </Box>
                                                </Box>
                                              ))}
                                            </Box>
                                          )}
                                          <Box
                                            margin="15px 0 0"
                                            pad="15px 0 0"
                                            style={{
                                              borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                            }}
                                          >
                                            <Text bold block>
                                              {' '}
                                              Remark{' '}
                                            </Text>
                                            <Spacer />
                                            <Text>{subject?.result?.comments}</Text>
                                          </Box>
                                        </TraitGroup>
                                      </Box>
                                    ))}

                                  {isCumulative &&
                                    cumulativeResult?.cumulative_result?.subject_results?.map(
                                      (subject) => (
                                        <Box pad="5px 20px">
                                          <TraitGroup
                                            margin="0"
                                            bodyBgColor="#fafafa"
                                            title={<Text>{subject.subject_name}</Text>}
                                            extras={
                                              <StatusIndicator
                                                label={subject?.result?.final_average}
                                                color={Theme.PrimaryGreen}
                                              />
                                            }
                                          >
                                            {charts ? (
                                              <Box display="flex" style={{ alignItems: 'center' }}>
                                                <Box width="50%">
                                                  {subject?.assessment_results?.map((item) => (
                                                    <Box margin="10px 0">
                                                      <Text uppercase size="11px">
                                                        {item?.result?.assessment_name}
                                                      </Text>
                                                      <Box pad="10px 0">
                                                        <Text bold size="14px">
                                                          {item?.result?.score}
                                                        </Text>
                                                      </Box>
                                                    </Box>
                                                  ))}
                                                </Box>
                                                <Box width="50%" align="right">
                                                  <RadialProgress
                                                    size={70}
                                                    thickness={5}
                                                    value={subject?.result?.final_average}
                                                    color={Theme.PrimaryGreen}
                                                  />
                                                </Box>
                                              </Box>
                                            ) : (
                                              <Box
                                                pad="1px"
                                                display="flex"
                                                style={{
                                                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                                                  borderRadius: Theme.SecondaryRadius,
                                                  flexWrap: 'wrap',
                                                }}
                                              >
                                                {cumulativeResult?.term_results?.map((term) => {
                                                  const subjectResult =
                                                    term?.term_result?.subject_results?.find(
                                                      (subj) =>
                                                        subj?.subject_id === subject?.subject_id,
                                                    );
                                                  return (
                                                    <Box
                                                      width="33.3%"
                                                      style={{
                                                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                                                      }}
                                                      key={`${subject?.subject_id}-${term?.term_result?.term?.term_type}`}
                                                    >
                                                      <Box
                                                        align="center"
                                                        pad="10px"
                                                        background={Theme.PrimaryFade}
                                                        style={{
                                                          borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                                                        }}
                                                      >
                                                        <Text>
                                                          {term?.term_result?.term?.term_type}
                                                        </Text>
                                                      </Box>
                                                      <Box align="center" pad="10px">
                                                        <Text>
                                                          {subjectResult?.result?.final_average}
                                                        </Text>
                                                      </Box>
                                                    </Box>
                                                  );
                                                })}
                                              </Box>
                                            )}
                                            <Box
                                              margin="15px 0 0"
                                              pad="15px 0 0"
                                              style={{
                                                borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                                              }}
                                            >
                                              <Text bold block>
                                                {' '}
                                                Remark{' '}
                                              </Text>
                                              <Spacer />
                                              <Text>{subject?.result?.comments}</Text>
                                            </Box>
                                          </TraitGroup>
                                        </Box>
                                      ),
                                    )}
                                </Box>
                                {/* Traits */}
                                {studentSkillsResults?.assessments?.map((item) => {
                                  const selectedSkills =
                                    item?.skill_assessments?.map(
                                      (elem) => elem.skill_rating_definition,
                                    ) ?? [];
                                  return (
                                    <>
                                      {selectedSkills.some((item) => item === null) ? null : (
                                        <Box background="#FFF">
                                          <Box
                                            pad="20px"
                                            margin="15px 0 0 0"
                                            background={Theme.PrimaryBackground}
                                          >
                                            <Text>{item?.skill_group?.name} / Traits</Text>
                                          </Box>
                                          <Box pad="20px">
                                            {item?.skill_assessments?.map((elem) => (
                                              <Box
                                                margin=" 0 0 10px"
                                                pad="12px 15px"
                                                style={{
                                                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                                                  borderRadius: Theme.SecondaryRadius,
                                                }}
                                              >
                                                <Grid sm="auto max-content" alignItems="center">
                                                  <Box>
                                                    <Text>{elem?.skill?.name}</Text>
                                                  </Box>
                                                  <Box
                                                    pad="10px 15px"
                                                    background={Theme.PrimaryFontColor}
                                                    style={{ borderRadius: Theme.PrimaryRadius }}
                                                  >
                                                    <Text bold size="15px" color="#FFF">
                                                      {elem?.skill_rating_definition?.rating}
                                                    </Text>
                                                  </Box>
                                                </Grid>
                                              </Box>
                                            ))}
                                          </Box>
                                        </Box>
                                      )}
                                    </>
                                  );
                                })}
                                {/* Comments */}
                                <Box background="#FFF">
                                  <Box pad="20px" background={Theme.PrimaryBackground}>
                                    <Text>Comments</Text>
                                  </Box>
                                  <Box pad="20px">
                                    <Box margin="0 0 15px 0">
                                      <Text bold block>
                                        {' '}
                                        Class Teacher{' '}
                                        <i
                                          className="saf-message-2"
                                          style={{ color: Theme.PrimaryGrey }}
                                        />{' '}
                                      </Text>
                                      <Spacer />
                                      <Text size="13px">
                                        {' '}
                                        <i>
                                          {classTeacherComment.length
                                            ? classTeacherComment[0].comments
                                            : ''}
                                        </i>
                                      </Text>
                                    </Box>
                                    <Box margin="0 0 15px 0">
                                      <Text bold block>
                                        {' '}
                                        Head Teacher{' '}
                                        <i
                                          className="saf-message-2"
                                          style={{ color: Theme.PrimaryGrey }}
                                        />{' '}
                                      </Text>
                                      <Spacer />
                                      <Text size="13px">
                                        {' '}
                                        <i>
                                          {principalComment.length
                                            ? principalComment[0].comments
                                            : ''}
                                        </i>
                                      </Text>
                                    </Box>
                                  </Box>
                                </Box>
                              </>
                            )}
                            {filteredConfig?.has_subject_traits &&
                              subjectTraitResult?.subject_scores?.length && (
                                <Box margin="30px 0 0 0">
                                  <SubjectTraitResult assessments={subjectTraitResult} />
                                </Box>
                              )}
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <CustomEmptyState
                          image={StudentEmpty}
                          title="No Report Available"
                          info="This child has no report available for this term."
                        />
                        {(selectedTerm?.value?.school_term_definition?.definition_order || 0) >
                        1 ? (
                          <Box align="center">
                            <Button onClick={handlePreviousResult}>
                              View Previous Term's Result
                            </Button>
                          </Box>
                        ) : null}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </Box>

          <ExtraActions
            open={extras}
            close={() => setExtras(!extras)}
            showCharts={() => setCharts(!charts)}
            chartsState={charts}
            openShareModal={() => handleOpenShareModal(true)}
            filterdConfig={filteredConfig}
            studentId={currentStudent.id}
            termValue={termValue}
            handlePrint={() => {
              if (isAspose && pdfURL) {
                window.open(`https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`, '_blank');
              } else {
                handlePrint();
              }
            }}
          />

          {openShareResultModal ? (
            <ShareViaEmail
              open={openShareResultModal}
              onClose={() => {
                setOpenShareResultModal(false);
                document.body.style.overflow = 'auto';
              }}
              parent_id={currentUser?.parent_id}
              term_id={selectedTerm?.value?.term_id}
              modalWidth="95vw"
            />
          ) : null}
        </Box>
      </ResultDiv>
      <PrintResult ref={componentRef}>
        {/* <div dangerouslySetInnerHTML={{ __html: html_template }} /> */}
        {html_template}
      </PrintResult>
    </>
  );
};

export default SingleStudentResultView;
