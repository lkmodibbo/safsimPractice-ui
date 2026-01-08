import { Avatar, Box, Button, Grid, Loader, Select, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { useEffect, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useAssessmentSection } from '../../hooks/useAssessmentSection';
import { useStudentProjection } from '../hooks/useStudentProjection';
import { SubjectProjectionProgress } from '../styles/SubjectProjectionProgress';

import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { CustomDateRangePicker } from 'components/datepicker';
import { SubjectDto } from 'generated';

type StudentDetailType = {
  name: string;
  id: string;
  student_id: string;
  photo: string;
  firstName: string;
  class_level_name: string;
  arm_name: string;
  arm_id: string;
  class_level_id: string;
  early_years: string;
};

type ProjectionReportPropsType = {
  student: StudentDetailType;
  subject: SubjectDto;
  termId?: string;
  trackProgress?: boolean;
};

const dateRangeOption = [
  { label: 'This Week', value: 'THIS_WEEK' },
  { label: 'This Month', value: 'THIS_MONTH' },
  { label: 'Last Month', value: 'LAST_MONTH' },
  { label: 'This Year', value: 'THIS_YEAR' },
  { label: 'Custom Range', value: 'CUSTOM_RANGE' },
];

export const ProjectionReport = ({
  student,
  subject,
  termId,
  trackProgress,
}: ProjectionReportPropsType) => {
  const [selectedDate, setSelectedDate] = useState(() => dateRangeOption[1]);

  const [rangeDate, setRangeDate] = useState({
    start: moment().startOf('month').format('YYYY-MM-DD'),
    end: moment().endOf('month').format('YYYY-MM-DD'),
  });

  const handleRangeChange = (data) => {
    const today = moment();
    switch (data?.value) {
      case 'THIS_WEEK':
        setRangeDate({
          start: today.startOf('week').format('YYYY-MM-DD'),
          end: today.endOf('week').format('YYYY-MM-DD'),
        });
        break;
      case 'THIS_MONTH':
        setRangeDate({
          start: today.startOf('month').format('YYYY-MM-DD'),
          end: today.endOf('month').format('YYYY-MM-DD'),
        });
        break;
      case 'LAST_MONTH':
        today.subtract(1, 'month');

        setRangeDate({
          start: today.startOf('month').format('YYYY-MM-DD'),
          end: today.endOf('month').format('YYYY-MM-DD'),
        });
        break;
      case 'THIS_YEAR':
        setRangeDate({
          start: today.startOf('year').format('YYYY-MM-DD'),
          end: today.endOf('year').format('YYYY-MM-DD'),
        });
        break;
      case 'CUSTOM_RANGE':
        break;
      default:
        break;
    }
    setSelectedDate(data);
  };

  // ######   S T A R T    :    P R O J E C T I O N     R E P O R T    L O G I C
  const { loadingReport, fetchStudentProjectionReport, studentReport } = useStudentProjection();
  useEffect(() => {
    if (student?.class_level_id && student?.id && subject?.id) {
      fetchStudentProjectionReport({
        classLevelId: student?.class_level_id,
        endDate: rangeDate?.end,
        startDate: rangeDate?.start,
        studentId: student?.id,
        subjectId: subject?.id,
      });
    }
  }, [
    fetchStudentProjectionReport,
    rangeDate?.end,
    rangeDate?.start,
    student?.class_level_id,
    student?.id,
    subject?.id,
  ]);
  // ######   E N D    :    P R O J E C T I O N     R E P O R T    L O G I C

  // ######   S T A R T    :    P R O J E C T I O N     A S S E S S M E N T     S E C T I O N    L O G I C
  // HANDLE PROJECTION ASSESSMENT SECTION FETCH
  const {
    loadingFetch: loadingAssessmentSection,
    assessmentSection,
    fetchAssessmentSection,
  } = useAssessmentSection();

  useEffect(() => {
    if (student?.class_level_id && subject?.id) {
      fetchAssessmentSection({
        classLevelId: student?.class_level_id,
        subjectId: subject?.id,
      });
    }
  }, [fetchAssessmentSection, student?.class_level_id, subject?.id]);
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T  L O G I C

  const componentRef = useRef(null);
  const handlePrint = useReactToPrint({
    content: () => componentRef?.current,
  });

  return (
    <>
      <Box pad="10px 0">
        <Grid
          default="max-content auto auto auto auto"
          md="max-content auto auto auto auto"
          sm="repeat(1, 1fr)"
        >
          <Text style={{ margin: 'auto 0' }}>The report is displayed for: </Text>{' '}
          <Box pad="0 10px 0 5px ">
            <Select
              // label="Subject"
              placeholder="Select date..."
              // loading={loadingSubjects}
              options={dateRangeOption}
              value={selectedDate}
              onChange={(value) => handleRangeChange(value)}
            />
          </Box>
          {selectedDate?.value === 'CUSTOM_RANGE' ? (
            <Box>
              <CustomDateRangePicker
                hideBtn
                onChange={(val) =>
                  setRangeDate({
                    start: moment(val[0]).format('YYYY-MM-DD'),
                    end: moment(val[1]).format('YYYY-MM-DD'),
                  })
                }
                value={[moment(rangeDate?.start)?.toDate(), moment(rangeDate?.end)?.toDate()]}
                spaceTop="0px"
              />
            </Box>
          ) : (
            <div />
          )}
          <Button
            className="hidden-print"
            onClick={() => handlePrint()}
            style={{ marginLeft: 'auto', background: '#e8e8ef', color: Theme.PrimaryFontColor }}
          >
            <i className="saf-printer" /> Download
          </Button>
          <a
            className="hidden-print"
            target="_blank"
            href={`/summary-report?student_id=${student?.id}&subject_id=${subject?.id}&date=${
              rangeDate?.start
            }&${termId ? `term_id=${termId}` : ''}`}
            style={{ marginLeft: '10px' }}
          >
            <Button style={{ background: '#e8e8ef', color: Theme.PrimaryFontColor }}>
              <i className="saf-calendar" /> Monthly Report
            </Button>
          </a>
        </Grid>
      </Box>
      {loadingReport ? (
        <Box pad="20px" align="center">
          <Loader />
        </Box>
      ) : (
        <Box
          style={{
            borderRadius: Theme.PrimaryRadius,
            border: `0.5px solid ${Theme.PrimaryBorderColor}`,
          }}
          ref={componentRef}
        >
          <Box
            pad="20px"
            display="flex"
            style={{
              borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
              alignItems: 'center',
            }}
          >
            <Avatar src={student?.photo} alt={student?.id ? student?.name : ''} size="45px" round />
            <Box pad="0 0 0 10px">
              <Text spaceLeft block bold>
                {' '}
                {student?.id && student?.name}{' '}
              </Text>
              <Text spaceLeft block>
                {' '}
                {student?.class_level_name} {student?.arm_name}
              </Text>
            </Box>

            {trackProgress ? (
              <Box pad="10px 10px" style={{ backgroundColor: '#f7f7f7', marginLeft: 'auto' }}>
                <Text block size="14px" style={{ textAlign: 'right' }}>
                  {studentReport?.pages_read}/{studentReport?.total_pages}
                </Text>
                <Spacer />
                <Text color={Theme.PrimaryGrey}>Page Completed</Text>
              </Box>
            ) : null}
            <Box></Box>
          </Box>
          <Grid default="100px auto" md="100px auto" sm="100px auto" gap="0">
            <Box
              pad="10px"
              style={{
                borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Text bold>Date</Text>
            </Box>
            <Box
              pad="10px"
              style={{
                borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Text>
                {moment(rangeDate?.start)?.format('ll')} ~ {moment(rangeDate?.end)?.format('ll')}
              </Text>
            </Box>
            {trackProgress ? (
              <>
                <Box
                  pad="10px"
                  style={{
                    borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Text bold>Progress</Text>
                </Box>
                <Box
                  pad="10px"
                  style={{
                    borderRight: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  }}
                >
                  <Text>Completed {studentReport?.progress} pages.</Text>
                </Box>
              </>
            ) : null}
          </Grid>
          {studentReport?.date_reports?.length ? (
            <SubjectProjectionProgress>
              <Box className="sp_progress_box">
                <div className="sp_progress_scroll">
                  <table className="sp_progress_table">
                    <thead>
                      <tr>
                        <th className="p_tal p_pd stick">
                          <Text size="18" bold>
                            Date
                          </Text>
                        </th>
                        {assessmentSection?.map((item) => (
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

                            {assessmentSection?.map((assSec, assSec_index) => {
                              const sections = item?.sections?.find(
                                (sec) => sec?.weekly_assessment?.id === assSec?.id,
                              );
                              return (
                                <td
                                  key={assSec?.id}
                                  style={{ maxWidth: '250px', textWrap: 'wrap', textAlign: 'left' }}
                                >
                                  {assSec_index === 0 &&
                                    ((item?.date_pages_read || 0) > 0 ||
                                      (item?.date_lines_read || 0) > 0) && (
                                      <span>
                                        Pages: <b>{item?.date_pages_read}</b>
                                        <br />
                                        Lines: <b>{item?.date_lines_read}</b>
                                        <br />
                                      </span>
                                    )}
                                  {sections?.question_answer_pairs?.map((qa) =>
                                    qa?.answer ? (
                                      <span>
                                        {qa?.question}: <b>{qa?.answer}</b>
                                        <br />
                                      </span>
                                    ) : null,
                                  )}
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
            </SubjectProjectionProgress>
          ) : (
            <Box>
              <CustomEmptyState
                image={EmptyStateImg}
                title="No report avaliable"
                info="There is currently no report for the date range selected"
              />
            </Box>
          )}
        </Box>
      )}
    </>
  );
};
