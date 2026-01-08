import { Theme } from 'config/theme';
import { useEffect, useMemo, useRef } from 'react';
import styled from 'styled-components';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Viewer, Worker } from '@react-pdf-viewer/core';
// eslint-disable-next-line import/no-extraneous-dependencies
import '@react-pdf-viewer/core/lib/styles/index.css';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBulkStudentsResultDataStart,
  fetchStudentResultDataStart,
} from 'redux/broadsheet/actions';
import {
  selectLoader,
  selectReportError,
  selectStudentData,
  selectlistOfstudentsData,
} from 'redux/broadsheet/selectors';
import useGenerateAsposeReport from './hooks/useGenerateAsposeReport';

import { Box, Button, Loader, Spacer, Text } from '@flexisaf/flexibull2';

import useReportTemplateGet from 'general-hooks/useReportTemplateGet';
import { StudentCumulativeReportResponse, StudentReportResponse } from 'generated';
import useLevelBulkStudentsReportGet from './hooks/useLevelBulkStudentsReportGet';
import useLevelStudentReportGet from './hooks/useLevelStudentReportGet';
import ResultTemplateBuilder from './resultTemplatebuilder';
// import { ReactDOMServer } from 'react-dom/server';
import { useReactToPrint } from 'react-to-print';

const Header = styled.div`
  width: 794px;
  margin: 0 auto;
  margin-top: 50px;

  @media print {
    display: none;
    margin-top: 0;
  }
`;

type filesProps = { content: any; name: string };

const ResultErrorMessage = () => (
  <Box margin="10% auto" width="60%" align="center" pad="150px 0">
    <Text align="center" block bold size="22px">
      We apologize, but it seems we've encountered an issue while generating the results. Please try
      again later. If the problem persists, feel free to reach out to our support team for
      assistance. We appreciate your understanding and patience.
    </Text>
  </Box>
);

type StudentResultProps = {
  studentId?: string;
  termId: string;
  classLevelId: string;
  armId: string;
  configId: string;
  reportId: string;
  cumulative: boolean;
  traitGroupId?: string;
  includeUnapproved: boolean;
  showPrint?: boolean;
  studentName?: string;
};

const StudentResult = ({
  studentId,
  termId,
  classLevelId,
  armId,
  configId,
  reportId,
  cumulative,
  traitGroupId,
  includeUnapproved,
  showPrint,
  studentName,
}: StudentResultProps) => {
  const dispatch = useDispatch();

  const studentPayload: StudentCumulativeReportResponse | StudentReportResponse =
    useSelector(selectStudentData);

  const bulkStudentsData = useSelector(selectlistOfstudentsData);
  const reportError = useSelector(selectReportError);
  const loading = useSelector(selectLoader);

  const {
    loadingResult,
    pdfURL,
    singleResult,
    singleCumulativeResult,
    bulkResult,
    bulkCumulativeResult,
    singleClassLevelResult,
    bulkClassLevelResult,
    bulkClassLevelCumulativeResult,
    singleClassLevelCumulativeResult,
  } = useGenerateAsposeReport();

  const { templateLoading, template: reportTemplate, fetchReportTemplate } = useReportTemplateGet();

  const {
    fetchBulkLevelResult,
    fetchBulkLevelCumulativeResult,
    levelStudentResults,
    loadingResult: levelBulkResultLoading,
  } = useLevelBulkStudentsReportGet();

  const {
    fetchStudentLevelResult,
    fetchStudentLevelCumulativeResult,
    levelStudentResult,
    loadingResult: levelResultLoading,
  } = useLevelStudentReportGet();

  useEffect(() => {
    if (reportId) {
      fetchReportTemplate({ id: reportId as string });
    }
  }, [fetchReportTemplate, reportId]);

  const isAspose = useMemo(() => {
    return reportTemplate?.aspose;
  }, [reportTemplate?.aspose]);

  const traitGroup = traitGroupId && traitGroupId !== 'undefined' ? traitGroupId : undefined;

  useEffect(() => {
    if (reportTemplate?.id) {
      if (studentId) {
        if (isAspose) {
          if (armId) {
            if (cumulative) {
              singleCumulativeResult(studentId, termId, configId, reportId, includeUnapproved);
            } else {
              singleResult(studentId, termId, configId, reportId, includeUnapproved, traitGroup);
            }
          } else {
            if (cumulative) {
              singleClassLevelCumulativeResult(
                studentId,
                termId,
                configId,
                reportId,
                includeUnapproved,
              );
            } else {
              singleClassLevelResult(
                studentId,
                termId,
                configId,
                reportId,
                includeUnapproved,
                traitGroup,
              );
            }
          }
        } else {
          if (armId) {
            dispatch(
              fetchStudentResultDataStart(studentId, termId, configId, cumulative, traitGroup),
            );
          } else {
            if (cumulative) {
              fetchStudentLevelCumulativeResult(
                studentId,
                configId,
                termId,
                includeUnapproved,
                traitGroup,
              );
            } else {
              fetchStudentLevelResult(studentId, configId, termId, includeUnapproved, traitGroup);
            }
          }
        }
      } else {
        if (isAspose) {
          if (armId) {
            if (cumulative) {
              bulkCumulativeResult(armId, classLevelId, termId, configId, reportId);
            } else {
              bulkResult(armId, classLevelId, termId, configId, reportId, traitGroup);
            }
          } else {
            if (cumulative) {
              bulkClassLevelCumulativeResult(armId, classLevelId, termId, configId, reportId);
            } else {
              bulkClassLevelResult(armId, classLevelId, termId, configId, reportId, traitGroup);
            }
          }
        } else {
          if (armId) {
            dispatch(
              fetchBulkStudentsResultDataStart(
                classLevelId,
                armId,
                termId,
                configId,
                cumulative,
                traitGroup,
              ),
            );
          } else {
            if (cumulative) {
              fetchBulkLevelCumulativeResult(
                classLevelId,
                configId,
                termId,
                includeUnapproved,
                traitGroup,
              );
            } else {
              fetchBulkLevelResult(classLevelId, configId, termId, includeUnapproved, traitGroup);
            }
          }
        }
      }
    }
  }, [
    dispatch,
    studentId,
    termId,
    classLevelId,
    armId,
    configId,
    cumulative,
    isAspose,
    singleCumulativeResult,
    reportId,
    includeUnapproved,
    singleResult,
    traitGroup,
    bulkCumulativeResult,
    bulkResult,
    reportTemplate?.id,
    fetchBulkLevelResult,
    fetchBulkLevelCumulativeResult,
    fetchStudentLevelResult,
    fetchStudentLevelCumulativeResult,
    singleClassLevelResult,
    bulkClassLevelResult,
    bulkClassLevelCumulativeResult,
    singleClassLevelCumulativeResult,
  ]);

  const generateBulkStudentsResult = (bulkStudentsData) => {
    const files: JSX.Element[] = [];

    bulkStudentsData?.forEach((data) => {
      if (reportTemplate?.id) {
        files.push(
          <ResultTemplateBuilder
            reportTemplate={reportTemplate}
            studentPayload={data}
            isCumulative={cumulative ? true : false}
          />,
        );
      }
    });

    return files;
  };

  let html_template: any = '';
  const aspose_template_url = `https://safsims.s3.us-east-2.amazonaws.com/${pdfURL}`;

  const printRef = useRef<HTMLDivElement>(null);
  // File name logic
  let fileName = 'report';
  if (studentName && studentId) {
    fileName = `${studentName}_${studentId}`;
  } else if (studentId) {
    fileName = `report_${studentId}`;
  }
  fileName = fileName.replace(/\s+/g, '_');
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: fileName,
  });

  if (!isAspose && reportTemplate?.id) {
    html_template = (
      <div ref={printRef}>
        {studentId ? (
          <ResultTemplateBuilder
            reportTemplate={reportTemplate}
            studentPayload={armId !== undefined ? studentPayload : levelStudentResult}
            isCumulative={cumulative ? true : false}
          />
        ) : (
          generateBulkStudentsResult(armId !== undefined ? bulkStudentsData : levelStudentResults)
        )}
      </div>
    );
  }

  return (
    <>
      {templateLoading ||
      loading ||
      loadingResult ||
      levelResultLoading ||
      levelBulkResultLoading ? (
        <Box align="center" pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
          <Spacer space="40px" />
          <Text block bold size="22px">
            Please wait while we process the result...
          </Text>
        </Box>
      ) : (
        <>
          {isAspose ? (
            <>
              {pdfURL ? (
                <>
                  {showPrint && (
                    <Header>
                      <Box align="right">
                        <Button
                          spaceRight
                          onClick={() => window.open(aspose_template_url, '_blank')}
                        >
                          Download Reportsheet
                        </Button>
                      </Box>
                    </Header>
                  )}
                  <div
                    style={{
                      width: '900px',
                      margin: '100px auto',
                    }}
                  >
                    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.min.js">
                      <Viewer fileUrl={aspose_template_url} />
                    </Worker>
                  </div>
                </>
              ) : (
                <ResultErrorMessage />
              )}
            </>
          ) : (
            <>
              {!reportError ? (
                <>
                  {showPrint && (
                    <Header>
                      <Box align="right">
                        <Button spaceRight onClick={handlePrint}>
                          Print Reportsheet
                        </Button>
                      </Box>
                    </Header>
                  )}
                  {html_template}
                </>
              ) : (
                <ResultErrorMessage />
              )}
            </>
          )}
        </>
      )}
    </>
  );
};

export default StudentResult;
