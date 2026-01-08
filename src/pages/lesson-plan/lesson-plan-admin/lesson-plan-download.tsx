import { Box, Button, Loader, PageTitle, Text } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import qs from 'query-string';
import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import styled from 'styled-components';
import LessonPlanReport from '../components/LessonPlanReport';
import useLessonPlansDownload from './hooks/useLessonPlanDownload';

const ReportWrapper = styled.div`
  @media print {
    .lesson-plan-report {
      page-break-after: always;
    }
    .lesson-plan-report:last-child {
      page-break-after: unset;
    }
  }
`;

const LessonPlanDownloadPage = () => {
  const { weekId } = useParams();
  const { levelId, subjectId, termId } = qs.parse(window?.location?.search);
  // const matches = useMatches();
  const { downloadLesssonPlan, lessonPlans, loading } = useLessonPlansDownload();

  useEffect(() => {
    if (weekId) {
      const payload = { weekId };
      if (levelId) {
        payload['classLevelId'] = levelId;
      }
      if (subjectId) {
        payload['subjectId'] = subjectId;
      }
      if (termId) {
        payload['termId'] = termId;
      }
      downloadLesssonPlan(payload);
    }
  }, [downloadLesssonPlan, weekId, levelId, subjectId, termId]);

  const componentRef = useRef();
  const ref = React.createRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
  });

  return (
    <>
      <Box pad="30px 36px">
        <PageTitle>
          <Text size={Theme.H6}> Lesson Plan Download </Text>
        </PageTitle>
        <BreadCrumbs
          links={[{ path: `/lesson-plan-view/${weekId}`, text: 'Lesson Plan Week' }]}
          last={'Download'}
        />

        <Box align="right">
          <Button iconLeft={<span className="saf-printer" />} onClick={() => handlePrint()}>
            Print
          </Button>
        </Box>
        <Box margin="30px 0 18px 0" ref={ref as any}>
          {loading ? (
            <Box pad="20px " section>
              <Loader />
            </Box>
          ) : (
            <ReportWrapper ref={componentRef}>
              {lessonPlans?.map((item, index) => (
                <LessonPlanReport key={index} item={item} />
              ))}
            </ReportWrapper>
          )}
        </Box>
      </Box>
    </>
  );
};

export default LessonPlanDownloadPage;
