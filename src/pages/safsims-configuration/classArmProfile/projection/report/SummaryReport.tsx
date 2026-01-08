import { Box, Button, Grid, Loader, Select, Spacer, Text, TextArea } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useStudentProjection } from '../hooks/useStudentProjection';
import { SubjectProjectionProgress } from '../styles/SubjectProjectionProgress';

import ButtonSmallIcon from 'assets/_button-small.svg';
import EmptyStateImg from 'assets/classEmptyState.svg';
import DatePicker from 'components/datepicker';
import { CustomEmptyState } from 'components/EmptyState';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import useSubjectsByStudentGet from 'general-hooks/useSubjectsByStudentGet';
import useTermByMonthYear from 'general-hooks/useTermByMonthYear';
import { StudentDto, WeeklyAssessmentDto } from 'generated';
import qs from 'query-string';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import { MonthType, SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import useAIComment from '../../results/hooks/useAIComment';
import AIComments from '../../results/modals/AIcomment';
import { useStudentProjectionComment } from '../hooks/useStudentProjectionComment';

type SummaryReportDisplayProps = {
  // studentReport,
  studentInfo: StudentDto;
  selectedSubject: SelectOptionType;
  selectedDate: string;
  onReportDataChange?: (hasData: boolean) => void;
};

export const SummaryReportDisplay = ({
  // studentReport,
  studentInfo,
  selectedSubject,
  selectedDate,
  onReportDataChange,
}: SummaryReportDisplayProps) => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const subjectId = selectedSubject?.value ?? '';

  // ######   S T A R T    :    P R O J E C T I O N     R E P O R T    L O G I C
  const { loadingReport, fetchStudentProjectionReport, studentReport } = useStudentProjection();
  useEffect(() => {
    if (studentInfo?.id && subjectId && studentInfo?.class_level_id) {
      fetchStudentProjectionReport({
        classLevelId: studentInfo?.class_level_id,
        endDate: moment(selectedDate).endOf('month').format('YYYY-MM-DD'),
        startDate: moment(selectedDate).startOf('month').format('YYYY-MM-DD'),
        studentId: studentInfo?.id,
        subjectId: subjectId,
      });
    }
  }, [
    fetchStudentProjectionReport,
    selectedDate,
    studentInfo?.class_level_id,
    studentInfo?.id,
    subjectId,
  ]);

  useEffect(() => {
    if (onReportDataChange) {
      const hasData = !!(studentReport?.date_reports && studentReport.date_reports.length > 0);
      onReportDataChange(hasData);
    }
  }, [studentReport?.date_reports, onReportDataChange]);
  // ######   E N D    :    P R O J E C T I O N     R E P O R T    L O G I C

  // ######   S T A R T    :    S U B J E CT   T E A C H E R   C O M M E N T
  const currentUser = useSelector(selectCurrentUser);
  const isStaff = currentUser?.user_type === 'staff';
  const isSubjectTeacher = selectedSubject?.extra?.subject_teachers?.find(
    (teacher) => teacher?.id === currentUser?.id,
  );

  const {
    loadingFetch,
    loadingSave,
    postStudentMonthlyReportComment,
    fetchStudentMonthlyReportComment,
    monthlyComment,
  } = useStudentProjectionComment();
  const [teacherComment, setTeacherComment] = useState(monthlyComment?.comments);

  useEffect(() => {
    setTeacherComment(monthlyComment?.comments);
  }, [monthlyComment?.comments]);

  useEffect(() => {
    if (subjectId && studentInfo?.id) {
      fetchStudentMonthlyReportComment({
        month: moment(selectedDate, 'YYYY-MM-DD').format('MMMM').toUpperCase() as MonthType,
        year: parseInt(moment(selectedDate, 'YYYY-MM-DD').format('YYYY')),
        studentId: studentInfo?.id,
        subjectId: subjectId as string,
      });
    }
  }, [fetchStudentMonthlyReportComment, selectedDate, studentInfo?.id, subjectId]);

  const onSaveComment = () => {
    const payload = {
      comments: teacherComment as string,
      month: moment(selectedDate, 'YYYY-MM-DD').format('MMMM').toUpperCase() as MonthType,
      year: parseInt(moment(selectedDate, 'YYYY-MM-DD').format('YYYY')),
      student_id: studentInfo?.id as string,
      subject_id: subjectId as string,
    };
    postStudentMonthlyReportComment(payload);
  };
  // ######   E N D    :    S U B J E CT   T E A C H E R   C O M M E N T

  // ######   S T A R T    :    A I    C O M M E N T
  const [openAICommentModal, setOpenAICommentModal] = useState(false);

  const {
    loadingComment,
    comment,
    generateMonthlyReportComment,
    resetComment,
    correctGrammar,
    loadingCorrectGrammar,
  } = useAIComment();

  const generateAIComment = () => {
    const payload = {
      classLevelId: studentInfo?.class_level_id ?? '',
      endDate: moment(selectedDate).endOf('month').format('YYYY-MM-DD'),
      startDate: moment(selectedDate).startOf('month').format('YYYY-MM-DD'),
      studentId: studentInfo?.id ?? '',
      subjectId: subjectId ?? '',
    };

    if (
      payload?.classLevelId &&
      payload?.endDate &&
      payload?.classLevelId &&
      payload?.studentId &&
      payload?.subjectId
    ) {
      generateMonthlyReportComment(payload);
    }
  };

  const saveGeneratedComment = (comment) => {
    setTeacherComment(comment);
    setOpenAICommentModal(false);
    resetComment();
  };

  const handleOpenAICommentModal = () => {
    generateAIComment();
    setOpenAICommentModal(true);
  };

  const handleCorrectGrammar = async () => {
    const corrected = await correctGrammar(teacherComment ?? '');
    setTeacherComment(corrected);
  };

  // ######   E N D    :    A I    C O M M E N T

  // ######   S T A R T  :  T A B L E   C O L U M N S   D I S P L A Y   L O G I C
  const tableColums: WeeklyAssessmentDto[] = useMemo(() => {
    const list: Record<string, WeeklyAssessmentDto> = {};

    studentReport?.date_reports?.forEach((row) => {
      row?.sections?.map((item) => {
        if (item?.weekly_assessment?.id) {
          if (list[item?.weekly_assessment?.id]) {
          } else {
            if (
              item?.question_answer_pairs?.filter((qa) => qa?.is_visible_in_report)?.length ||
              item?.weekly_assessment?.order === 0
            ) {
              list[item.weekly_assessment.id] = item?.weekly_assessment;
            }
          }
        }
      });
    });

    const newList = Object.values(list).sort((a, b) => {
      if ((a?.order || 0) > (b?.order || 0)) {
        return 1;
      }
      return -1;
    });

    return newList || [];
  }, [studentReport?.date_reports]);
  // ######   E N D  :  T A B L E   C O L U M N S   D I S P L A Y   L O G I C

  const headerText = useMemo(() => {
    let text: any = '';

    studentReport?.date_reports?.forEach((report) => {
      report?.sections?.forEach((section) => {
        section?.question_answer_pairs?.forEach((qa, qa_index) => {
          if (qa?.is_visible_in_report_header) {
            text = qa?.answer;
          }
        });
      });
    });

    return text;
  }, [studentReport]);

  // Check if we have report data
  const hasReportData = !!(studentReport?.date_reports && studentReport.date_reports.length > 0);

  return (
    <Box>
      {loadingReport && loadingFetch ? (
        <Box pad="20px" align="center">
          <Loader />
        </Box>
      ) : (
        <Box
          style={{
            borderRadius: Theme.PrimaryRadius,
            border: `0.5px solid ${Theme.PrimaryBorderColor}`,
            background: '#FFFFFF',
          }}
        >
          {hasReportData ? (
            <>
              <Box
                pad="20px"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                }}
              >
                <Box>
                  <Text size="24px" bold>
                    {schoolInfo?.basic_school_information_dto?.school_name}
                  </Text>
                  <br />
                  <Text size="18px" bold>
                    Monthly Report
                  </Text>
                </Box>
                <Box>
                  <img
                    src={schoolInfo?.basic_school_information_dto?.logo}
                    alt={schoolInfo?.basic_school_information_dto?.school_name}
                    style={{ height: '140px' }}
                  />
                </Box>
              </Box>
              <Box
                pad="15px"
                style={{
                  borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  textAlign: 'center',
                }}
              >
                <Text size="18px" bold block>
                  {studentInfo?.id ? nameOrder({ data: studentInfo }) : ''}
                </Text>
                <Spacer />
                <Text
                  style={{
                    padding: '5px',
                    marginTop: '8px',
                    borderRadius: Theme.SecondaryRadius,
                    background: `${Theme.PrimaryBorderColor}60`,
                  }}
                >
                  Is Currently on: <b>{selectedSubject?.label}</b>
                </Text>
                <Spacer />
                <Text
                  style={{
                    padding: '5px',
                    marginTop: '8px',
                  }}
                >
                  {headerText}
                </Text>
              </Box>
            </>
          ) : null}

          {(isStaff || monthlyComment?.comments) && hasReportData ? (
            <>
              <Grid default="repeat(3, 1fr)" md="repeat(3, 1fr)" sm="repeat(3, 1fr)" gap="0">
                <Box
                  pad="20px"
                  style={{
                    borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Text block>Attendance</Text>
                  <Spacer />
                  <Text size="14px" bold>
                    {' '}
                    {studentReport?.attendance
                      ? Math.floor(studentReport?.attendance * 100) / 100
                      : 0}
                    %
                  </Text>
                </Box>
                <Box
                  pad="20px"
                  style={{
                    borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Text block>Progress</Text>
                  <Spacer />
                  <Text size="14px" bold>
                    Completed {studentReport?.progress} pages.
                  </Text>
                </Box>
                <Box
                  pad="20px"
                  style={{
                    borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Text block>Projection Status</Text>
                  <Spacer />
                  <Text size="14px" block bold>
                    {studentReport?.progress_status?.replace('_', ' ')}{' '}
                    {studentReport?.progress_status === 'AHEAD' ||
                    studentReport?.progress_status === 'BEHIND'
                      ? `(${studentReport?.progress_status_pages})`
                      : ''}
                  </Text>
                </Box>
              </Grid>
              <SubjectProjectionProgress>
                <Box className="sp_progress_box">
                  <div className="sp_progress_scroll">
                    <table className="sp_progress_table">
                      <thead>
                        <tr>
                          <th className="p_tal p_pd stick">
                            <Text size="18">Date</Text>
                          </th>
                          {tableColums?.map((item) => (
                            <th key={item?.id}>{item?.title}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody style={{ textAlign: 'left' }}>
                        {studentReport?.date_reports?.map((item, index) => {
                          return (
                            <tr key={index}>
                              <td className="stick" style={{ minWidth: '80px', textAlign: 'left' }}>
                                <Text> {item?.date && moment(item?.date)?.format('ll')}</Text>
                              </td>

                              {tableColums?.map((assSec, assSec_index) => {
                                const sections = item?.sections?.find(
                                  (sec) => sec?.weekly_assessment?.id === assSec?.id,
                                );

                                let backgroundColor = `transparent`;
                                let color = `unset`;
                                let fontWeight: number | string = `unset`;

                                const answerElement: any = [];

                                sections?.question_answer_pairs?.forEach((qa, qa_index) => {
                                  const showAnswer = qa?.is_visible_in_report;
                                  if (showAnswer) {
                                    if (
                                      qa?.question_type === 'DROP_DOWN' &&
                                      qa?.answer_option_color
                                    ) {
                                      backgroundColor = qa?.answer_option_color ?? `transparent`;
                                      color = '#FFFFFF';
                                      fontWeight = 600;
                                    }

                                    answerElement.push(
                                      <span key={qa_index}>
                                        {qa?.answer}
                                        <br />
                                      </span>,
                                    );
                                  }
                                });

                                return (
                                  <td
                                    key={assSec?.id}
                                    style={{
                                      maxWidth: '250px',
                                      textWrap: 'wrap',
                                      textAlign: 'center',
                                      backgroundColor,
                                      color,
                                      fontWeight,
                                    }}
                                  >
                                    {assSec_index === 0 &&
                                      ((item?.date_pages_read || 0) > 0 ||
                                        item?.date_pages_read === 0 ||
                                        (item?.date_lines_read || 0) > 0 ||
                                        item?.date_lines_read === 0) && (
                                        <span>
                                          Pages: {item?.date_pages_read}, Lines:{' '}
                                          {item?.date_lines_read}.{' '}
                                        </span>
                                      )}
                                    {answerElement}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Box>
                {isStaff && isSubjectTeacher ? (
                  <>
                    <Box pad="40px 10px 20px 10px" style={{ maxWidth: '450px' }}>
                      <TextArea
                        label="Teacher comment"
                        name="Teacher Comment"
                        value={teacherComment}
                        placeholder="Enter teacher comment..."
                        onChange={(e) => setTeacherComment(e?.target?.value)}
                        style={{ minWidth: '350px', marginBottom: '5px', minHeight: '80px' }}
                      />

                      <Box pad="10px 0" display="flex" style={{ gap: '10px' }}>
                        <Button
                          color={Theme.PrimaryFontColor}
                          iconLeft={<i className="saf-bubble" />}
                          onClick={() => handleOpenAICommentModal()}
                        >
                          {' '}
                          Generate{' '}
                        </Button>
                        <Button
                          type="button"
                          style={{
                            color: '#6B7280',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            outline: 'none',
                          }}
                          onClick={handleCorrectGrammar}
                          onFocus={(e) => (e.currentTarget.style.outline = 'none')}
                          disabled={loadingCorrectGrammar}
                        >
                          <span style={{ display: 'flex', alignItems: 'center' }}>
                            <img src={ButtonSmallIcon} alt="icon" height={16} />
                          </span>
                        </Button>
                        <Button
                          disabled={
                            loadingFetch ||
                            loadingSave ||
                            teacherComment === monthlyComment?.comments
                          }
                          loading={loadingFetch || loadingSave}
                          onClick={() => onSaveComment()}
                          style={{ marginLeft: 'auto' }}
                        >
                          Save Comment
                        </Button>
                      </Box>

                      <AIComments
                        open={openAICommentModal}
                        close={() => setOpenAICommentModal(false)}
                        AImodalTitle={`Generate Monthly Report`}
                        studentResults={{}}
                        studentInfo={studentInfo}
                        loadingComment={loadingComment}
                        comment={comment}
                        saveGeneratedComment={saveGeneratedComment}
                        generateAIComment={generateAIComment}
                      />
                    </Box>
                  </>
                ) : (
                  <Box pad="20px 10px">
                    <Text block size="10px">
                      Teacher's comment
                    </Text>
                    <br />
                    <Text block size="14px">
                      {monthlyComment?.comments}
                    </Text>
                  </Box>
                )}
              </SubjectProjectionProgress>
            </>
          ) : (
            <Box>
              <CustomEmptyState
                image={EmptyStateImg}
                title="No report avaliable"
                info="There is currently no report for the month."
              />
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

type SummaryReportProps = {
  studentID?: string;
  subjectID?: string;
  startDate?: string;
  hideSubjectOption: boolean;
  hideDateOption: boolean;
};

const SummaryReport = ({
  studentID,
  subjectID,
  startDate,
  hideSubjectOption,
  hideDateOption,
}: SummaryReportProps) => {
  const { term_id, student_id, subject_id, date } = qs.parse(window.location.search);

  const student_Id = studentID ? studentID : (student_id as string);
  const urlSubjectId = subjectID ? subjectID : (subject_id as string);
  const urlDate = startDate
    ? startDate
    : moment(date as string, 'YYYY-MM-DD')
        .startOf('month')
        .format('YYYY-MM-DD');

  const [selectedDate, setSelectedDate] = useState(urlDate);
  const [hasReportData, setHasReportData] = useState(true); // Track if report has data

  useEffect(() => {
    if (startDate) {
      setSelectedDate(startDate);
    }
  }, [startDate]);

  const { term } = useTermByMonthYear({
    month: moment(selectedDate, 'YYYY-MM-DD').format('MMMM').toUpperCase() as MonthType,
    year: parseInt(moment(selectedDate, 'YYYY-MM-DD').format('YYYY')),
  });

  const termId = term?.term_id;

  const { studentInfo, loadingStudent } = useStudentInfoByTermGet({
    studentId: student_Id,
    month: moment(selectedDate, 'YYYY-MM-DD').format('MMMM').toUpperCase() as MonthType,
    year: parseInt(moment(selectedDate, 'YYYY-MM-DD').format('YYYY')),
  });

  // ######   S T A R T    :    S T U D E N T   S U B J E C T   L I S T
  // HANDLE STUDENT SUBJECT LIST
  const [selectedSubject, setSelectedSubject] = useState<SelectOptionType>(null);
  const { loadingSubjects, subjects, fetchSubjectsByStudent } = useSubjectsByStudentGet();

  useEffect(() => {
    if (studentInfo?.id && studentInfo?.class_level_id && studentInfo?.arm_id && termId) {
      fetchSubjectsByStudent({
        studentId: studentInfo?.id,
        classLevelId: studentInfo?.class_level_id,
        armId: studentInfo?.arm_id,
        termId: termId,
      });
    }
  }, [
    termId,
    fetchSubjectsByStudent,
    studentInfo?.arm_id,
    studentInfo?.class_level_id,
    studentInfo?.id,
  ]);

  const modiSubjectList = useMemo(() => {
    const list =
      subjects?.map((item) => {
        if (item?.id === urlSubjectId) {
          setSelectedSubject({
            label: item?.subject_name ?? '',
            value: item?.id,
            extra: item,
          });
        }
        return {
          label: item?.subject_name ?? '',
          value: item?.id,
          extra: item,
        };
      }) ?? [];

    if (list?.length > 0) {
      if (!urlSubjectId) {
        setSelectedSubject(list[0]);
      }
    } else {
      setSelectedSubject(null);
    }

    return list;
  }, [subjects, urlSubjectId]);
  // ######   E N D    :    S T U D E N T   S U B J E C T   L I S T

  const componentRef = useRef(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef?.current,
  });

  return (
    <Box pad="10px 5px" display="flex">
      <Box pad="10px 0" style={{ maxWidth: '1140px', width: '100%', margin: '0 auto' }}>
        <Box pad="10px 0">
          <Grid default="max-content  auto" md="max-content  auto" sm="repeat(1, 1fr)">
            <Box
              pad="0 10px 0 5px "
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                justifyContent: 'space-between',
              }}
            >
              {!hideDateOption ? (
                <DatePicker
                  label={<Text size="10px">Month/Year</Text>}
                  hideDay
                  value={selectedDate}
                  onDateChange={(date) =>
                    setSelectedDate(moment(date).startOf('month').add(1, 'day').toISOString())
                  }
                />
              ) : null}
              {!hideSubjectOption ? (
                <Select
                  label="Subject"
                  placeholder="Select subject..."
                  loading={loadingSubjects}
                  options={modiSubjectList}
                  value={selectedSubject}
                  onChange={(value) => setSelectedSubject(value)}
                />
              ) : null}
            </Box>

            {hasReportData && (
              <Button
                className="hidden-print"
                onClick={() => handlePrint()}
                style={{ marginLeft: 'auto', background: '#e8e8ef', color: Theme.PrimaryFontColor }}
              >
                <i className="saf-printer" /> Download
              </Button>
            )}
          </Grid>
        </Box>
        {loadingStudent ? (
          <Box pad="20px" align="center">
            <Loader />
          </Box>
        ) : (
          <Box ref={componentRef} pad="10px" style={{ background: '#FFF' }}>
            {studentInfo?.id && selectedDate && (
              <SummaryReportDisplay
                selectedDate={selectedDate}
                studentInfo={studentInfo}
                selectedSubject={selectedSubject}
                onReportDataChange={setHasReportData}
              />
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default SummaryReport;
