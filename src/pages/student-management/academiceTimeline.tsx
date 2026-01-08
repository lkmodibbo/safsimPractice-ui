import { Box, Button, Grid, Loader, Spacer, Text } from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useReportTemplateGet from 'general-hooks/useReportTemplateGet';
import useStudentInfoByTermGet from 'general-hooks/useStudenInfoByTermGet';
import { AcademicTimeLineProjection, TranscriptDto } from 'generated';
import moment from 'moment';
import useGenerateAsposeReport from 'pages/broadsheet/broadsheets/hooks/useGenerateAsposeReport';
import useFilteredConfig from 'pages/parents/results/hooks/custom/useFilteredConfig ';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import DownloadModal from './modals/downloadTranscriptModal';
import { StudentBioType } from './student-interfaces';

const Session = styled.ul`
  margin-top: 2rem;
  margin-left: -2rem;
  border-radius: 12px;
  position: relative;
  list-style: none;

  & li {
    padding: 0 20px 2.5rem 20px;
    border-left: 1px solid #abaaed;
    position: relative;
    /* padding-left: 20px; */
    margin-left: 10px;
    list-style: none;

    &.session-title {
      &::before {
        content: '';
        width: 10px;
        height: 10px;
        background: #4e5ed3;
        border: 1px solid #4e5ed3;
        box-shadow: 3px 3px 0px #bab5f8;
        box-shadow: 3px 3px 0px #bab5f8;
        border-radius: 10%;
        position: absolute;
        left: -8px;
        top: 2px;
      }
    }

    &:last-child {
      border: 0px;
      padding-bottom: 0;
    }

    &::before {
      content: '';
      width: 15px;
      height: 15px;
      background: white;
      border: 1px solid #4e5ed3;
      box-shadow: 3px 3px 0px #bab5f8;
      box-shadow: 3px 3px 0px #bab5f8;
      border-radius: 50%;
      position: absolute;
      left: -10px;
      top: 0px;
    }

    & .time {
      color: #2a2839;
      font-family: 'Poppins', sans-serif;
      font-weight: 500;
      margin-bottom: 16px;
    }
  }
`;

type Props = {
  academicTimeline: AcademicTimeLineProjection[];
  student: StudentBioType;
  transcript: TranscriptDto[];
  loadingTranscript: boolean;
};

const AcademicTimeline = ({ academicTimeline, student, transcript, loadingTranscript }: Props) => {
  const schoolInfo = useSelector(selectSchoolInfo);

  const groupedBySession = academicTimeline?.reduce((acc, item) => {
    const session = item?.session_name as string;
    if (!acc[session]) {
      acc[session] = [];
    }
    acc[session].push(item);
    return acc;
  }, {});

  const groupBySessionAndTerm = (data) => {
    const roleMap = data.reduce((acc, current) => {
      const sessionId = current.term.session.id;
      const level = current.class_information;

      if (!acc[sessionId]) {
        acc[sessionId] = {
          session: sessionId,
          terms: [],
          class_level: level,
        };
      }

      acc[sessionId].terms.push({
        studentResult: current.student_results,
        term: current.term,
        subjectsOffered: current.subjects_offered,
      });
      return acc;
    }, {});

    return Object.keys(roleMap).map((roleName) => {
      const sessionData = roleMap[roleName];
      sessionData.terms.sort((a, b) => {
        const order = { FIRST: 1, SECOND: 2, THIRD: 3 };
        return (order[a.term.term_type] || 0) - (order[b.term.term_type] || 0);
      });

      return {
        session: sessionData.session,
        terms: sessionData.terms,
        class_level: sessionData.class_level,
      };
    });
  };

  const groupedData = groupBySessionAndTerm(transcript);

  const subjectDataMap = {};

  groupedData.forEach((session) => {
    const sessionKey = session.session;

    session.terms.forEach((term) => {
      term.subjectsOffered.forEach((subject) => {
        const subjectResult = term.studentResult.find((result) =>
          result.subject_results.some((subResult) => subResult.subject_id === subject.id),
        );

        if (subjectResult) {
          const resultData = subjectResult.subject_results.find(
            (subResult) => subResult.subject_id === subject.id,
          );

          if (!subjectDataMap[subject.id]) {
            subjectDataMap[subject.id] = {
              name: subject.subject_name,
              results: {},
            };
          }

          if (!subjectDataMap[subject.id].results[sessionKey]) {
            subjectDataMap[subject.id].results[sessionKey] = {};
          }

          subjectDataMap[subject.id].results[sessionKey][term.term.term_type] = {
            grade: resultData.result.grade,
            score: resultData.result.score,
          };
        }
      });
    });
  });

  const [selectedTerm, setSelectedTerm] = useState('');

  const { loadingStudent, studentInfo } = useStudentInfoByTermGet({
    studentId: student?.id as string,
    termId: selectedTerm,
  });

  const level_id = studentInfo?.class_level_id ?? '';

  const { configurations, filteredConfig, setFilteredConfig, configLoading } = useFilteredConfig({
    level_id,
    studentId: student?.id as string,
    termId: selectedTerm,
  });

  const { templateLoading, templates } = useReportTemplateGet();

  const reportTemplate = templates?.find((item) => item?.id === filteredConfig?.report_template_id);

  const resultConfigId = filteredConfig?.id;
  const isCumulative = filteredConfig?.type === 'CUMULATIVE';
  const traitGroupId = filteredConfig?.trait_group?.id;

  const templateResultURL = `/student-report?studentId=${
    student?.id
  }&termId=${selectedTerm}&configId=${resultConfigId}&reportId=${reportTemplate?.id}${
    isCumulative ? `&cumulative=true` : ''
  }&traitGroupId=${traitGroupId}`;

  const isAspose = reportTemplate?.aspose;
  const { loadingResult, pdfURL, singleResult, singleCumulativeResult, setPdfURL } =
    useGenerateAsposeReport();
  const asposeResultURL = `https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`;

  useEffect(() => {
    if (selectedTerm && filteredConfig) {
      window.open(templateResultURL, '_blank');
    }
  }, [selectedTerm, templateResultURL, filteredConfig]);

  useEffect(() => {
    if (isAspose && pdfURL) {
      window.open(asposeResultURL, '_blank');
    }
  }, [asposeResultURL, pdfURL, isAspose]);

  const handleViewResult = (term) => {
    if (!term) {
      return;
    }

    setSelectedTerm(term);
  };

  const [openDownloadModal, setOpenDownloadModal] = useState(false);

  return (
    <>
      {loadingTranscript ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          {transcript?.length ? (
            <Box>
              <Grid default="auto max-content" alignItems="flex-end">
                <Box>
                  <Text
                    block
                    size={Theme.H5}
                    color={Theme.PrimaryFontColor}
                    style={{ fontWeight: '600' }}
                  >
                    Academic Timeline
                  </Text>
                  <Spacer />
                  <Text size="14px" color={Theme.PrimaryFontColor}>
                    This timeline represents the student’s academic history since joining the school
                    up on till the present date
                  </Text>
                </Box>
                <Box pad="0 20px 0 0">
                  <Button
                    color={Theme.PrimaryFontColor}
                    iconRight={<i className="flexibull-angle-down" />}
                    progress={loadingTranscript}
                    disabled={loadingTranscript}
                    onClick={() => setOpenDownloadModal(true)}
                  >
                    Download Transcript
                  </Button>
                </Box>
              </Grid>

              <Spacer space={24} />
              {Object.entries(groupedBySession)?.map(([session, terms], index) => (
                <Session key={index}>
                  <li className="session-title">
                    <Text size={Theme.H6} style={{ fontWeight: '900' }}>
                      {session}
                    </Text>
                  </li>
                  {(terms as any)?.map((term, termIndex) => (
                    <li key={`${index}-${termIndex}`}>
                      <div className="time">
                        <Text
                          size="14px"
                          color={Theme.PrimaryFontColor}
                          style={{ fontWeight: '600' }}
                        >
                          {term?.term_name}
                        </Text>{' '}
                        <Text size="14px" color={Theme.PrimaryGrey}>
                          ({moment(term?.term_start_date).format('Do MMM, YYYY')} -{' '}
                          {moment(term?.term_end_date).format('Do MMM, YYYY')})
                        </Text>
                      </div>
                      <Grid default="auto max-content">
                        <Box>
                          <Text block size={Theme.H6} color={Theme.PrimaryFontColor}>
                            {`${term?.class_level_short_name} ${term?.arm_name}`}
                          </Text>
                          <Text uppercase size={Theme.Small} color={Theme.PrimaryFontColor}>
                            {term?.class_level_name}
                          </Text>
                        </Box>

                        <Button
                          color="#E1E4EA"
                          fontColor={Theme.PrimaryFontColor}
                          iconLeft={<i className="saf-import" />}
                          onClick={() => handleViewResult(term?.term_id)}
                          progress={selectedTerm === term?.term_id && configLoading}
                          disabled={selectedTerm === term?.term_id && configLoading}
                        >
                          {' '}
                          <Text> Download result</Text>{' '}
                        </Button>
                      </Grid>
                    </li>
                  ))}
                </Session>
              ))}
            </Box>
          ) : (
            <CustomEmptyState image={EmptyFolder} title="There are currently no records." />
          )}
        </>
      )}
      <DownloadModal
        open={openDownloadModal}
        close={() => setOpenDownloadModal(false)}
        student={student}
        schoolInfo={schoolInfo}
        groupedData={groupedData}
        subjectDataMap={subjectDataMap}
        transcript={transcript}
      />
    </>
  );
};

export default AcademicTimeline;
