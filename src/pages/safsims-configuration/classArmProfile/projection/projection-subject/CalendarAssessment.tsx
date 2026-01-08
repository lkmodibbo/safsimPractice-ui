import { Box, Loader } from '@flexisaf/flexibull2';
import { ProjectionConfigDto, StudentProjectionAssessmentProgressResponse } from 'generated';

import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { getUrlParam } from 'utils/utils';
import { useBook } from '../../hooks/useBook';
import { useStudentProjectionAssessment } from '../hooks/useStudentProjectionAssessment';
import { ReviewModal } from './ReviewModal';

const localizer = momentLocalizer(moment);

type CalendarAssessmentProps = {
  studentProgress: StudentProjectionAssessmentProgressResponse;
  projectionConfig: ProjectionConfigDto;
  subjectId: string;
};

const CalendarAssessment = ({
  studentProgress,
  projectionConfig,
  subjectId,
}: CalendarAssessmentProps) => {
  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;

  const [openReviewModal, setOpenReviewModal] = useState<string | boolean>(false);
  const [date, setDate] = useState(new Date());
  const onNavigate = useCallback((newDate) => setDate(newDate), [setDate]);

  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T   C A L E N D A R  L O G I C
  // HANDLE PROJECTION ASSESSMENT SECTION FETCH
  const [rangeDate, setRangeDate] = useState({
    start: moment().startOf('month').format('YYYY-MM-DD'),
    end: moment().endOf('month').format('YYYY-MM-DD'),
  });
  const { loadingFetch, contentCalendar, fetchStudentProjectionCalendar } =
    useStudentProjectionAssessment();
  useEffect(() => {
    if (studentProgress?.student?.id) {
      fetchStudentProjectionCalendar({
        endDate: rangeDate?.end,
        startDate: rangeDate?.start,
        studentId: studentProgress?.student?.id,
        subjectId: subjectId,
        classLevelId: urlLevel,
      });
    }
  }, [
    fetchStudentProjectionCalendar,
    rangeDate?.end,
    rangeDate?.start,
    studentProgress?.student?.id,
    subjectId,
    urlLevel,
  ]);

  const handleRangeChange = (newRange) => {
    const start = moment(newRange?.start)?.format('YYYY-MM-DD');
    const end = moment(newRange?.end)?.format('YYYY-MM-DD');
    if (start !== end) {
      setRangeDate({
        start: moment(newRange?.start)?.format('YYYY-MM-DD'),
        end: moment(newRange?.end)?.format('YYYY-MM-DD'),
      });
    }
  };
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T   C A L E N D A R  L O G I C

  // ######   S T A R T  :  B O O K   L O G I C
  const { loadingFetch: loadingBooks, fetchBooks, books } = useBook();
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);
  // ######   E N D  :  B O O K   L O G I C

  return (
    <Box pad="20px 0">
      {loadingFetch ? (
        <Box align="center">
          <Loader margin="auto" />
        </Box>
      ) : (
        <Calendar
          localizer={localizer}
          events={contentCalendar?.map((item) => ({
            title: projectionConfig?.track_progress
              ? `${item?.pages_read} Page${(item?.pages_read || 0) > 1 ? 's' : ''}, ${
                  item?.lines_read
                } Line${(item?.lines_read || 0) > 1 ? 's' : ''}.`
              : 'Recorded',
            start: item?.date ? new Date(item?.date) : new Date(),
            end: item?.date ? new Date(item?.date) : new Date(),
            allDay: true,
          }))}
          views={['month']}
          date={date}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 500 }}
          onRangeChange={(dateObj) => handleRangeChange(dateObj)}
          onNavigate={onNavigate}
          onSelectEvent={({ start }) => setOpenReviewModal(moment(start).format('YYYY-MM-DD'))}
        />
      )}

      <ReviewModal
        open={openReviewModal ? true : false}
        selectedDate={openReviewModal as string}
        close={() => setOpenReviewModal(false)}
        studentProgress={studentProgress}
        classLevelId={urlLevel}
        termId={urlTerm}
        subjectId={subjectId}
        books={books}
        trackProgress={projectionConfig?.track_progress ? true : false}
      />
    </Box>
  );
};

export default CalendarAssessment;
