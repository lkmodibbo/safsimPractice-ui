import { Box, Grid, Loader, Notify, Tabs } from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import useStudentByClasslevelGet from 'general-hooks/useStudentByClasslevelGet';
import {
  ProjectionConfigDto,
  StudentProjectionAssessmentProgressResponse,
  StudentProjectionAssessmentRequest,
} from 'generated';
import moment from 'moment';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import useActivityGet from 'pages/safsims-configuration/notification/hooks/useActivityGet';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTermObject } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';
import { ValidateAttendanceDate, getUrlParam, nameOrder } from 'utils/utils';
import { useAssessmentSection } from '../../hooks/useAssessmentSection';
import useAttendanceConfig from '../../hooks/useAttendanceConfig';
import { useBook } from '../../hooks/useBook';
import { useStudentProjectionAssessment } from '../hooks/useStudentProjectionAssessment';
import AssessmentSheet, { SaveStudentAssessmentType } from './AssessmentSheet';
import { DeleteAssessmentModal } from './DeleteAssessmentModal';

type RecordAssessmentProps = {
  studentProgress: StudentProjectionAssessmentProgressResponse;
  projectionConfig: ProjectionConfigDto;
  subjectId: string;
};

const RecordAssessment = ({
  studentProgress,
  projectionConfig,
  subjectId,
}: RecordAssessmentProps) => {
  const urlLevel = getUrlParam('level') as string;
  const urlArm = getUrlParam('arm') as string;
  const urlTerm = getUrlParam('term') as string;
  const currentTermObj = useSelector(selectCurrentTermObject);
  const format = 'YYYY-MM-DD';

  const startDate = moment(currentTermObj?.start_date).format(format);
  const endDate = moment(currentTermObj?.end_date).format(format);

  const [selectedDate, setSelectedDate] = useState(moment());

  // ######   S T A R T  :  S T A F F    &    S T D U E N T    L O G I C
  const { studentList } = useStudentByClasslevelGet({
    classLevelId: urlLevel,
    termId: urlTerm,
  });

  const { staffContent } = useAllStaffGet({ paginated: false });

  const personaList = useMemo(() => {
    const listOption: SelectOptionType[] = [];

    studentList?.forEach((st) => {
      const name = nameOrder({ data: st });
      listOption.push({ label: name, value: name });
    });

    staffContent?.forEach((staff) => {
      const name = nameOrder({ data: staff });
      listOption.push({ label: name, value: name });
    });

    return listOption;
  }, [staffContent, studentList]);
  // ######   E N D  :  S T A F F    &    S T D U E N T    L O G I C

  // ######   S T A R T  :  B O O K   L O G I C
  const { loadingFetch: loadingBooks, fetchBooks, books } = useBook();
  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);
  // ######   E N D  :  B O O K   L O G I C

  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T  L O G I C
  // HANDLE PROJECTION ASSESSMENT SECTION FETCH
  const {
    loadingFetch: loadingAssessmentSection,
    assessmentSection,
    fetchAssessmentSection,
  } = useAssessmentSection();

  useEffect(() => {
    if (urlLevel && subjectId) {
      fetchAssessmentSection({
        classLevelId: urlLevel,
        subjectId: subjectId,
      });
    }
  }, [fetchAssessmentSection, urlLevel, subjectId]);
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T  L O G I C

  // ######   S T A R T  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C
  // HANDLE PROJECTION ASSESSMENT QUESTION FETCH
  const {
    loadingFetch: loadingStudentAssessment,
    loadingSave,
    fetchStudentProjectionAssessment,
    studentAssessmentList,
    postStudentProjectionAssessment,
  } = useStudentProjectionAssessment();

  const { activities } = useActivityGet({
    startDate,
    endDate,
  });
  const { attendanceConfig } = useAttendanceConfig({ classLevelId: urlLevel, termId: urlTerm });

  const handleSelectedDate = (date) => {
    const momentDate = moment(date);
    ValidateAttendanceDate(activities, momentDate, attendanceConfig?.days)
      .then(() => {
        setSelectedDate(date);
      })
      .catch((errorMessage) => {
        const customMessage = (errorMessage as string).replace('attendance', 'assessment');
        Notify(customMessage, { status: 'error' });
      });
  };

  const onFetchStudentProjectionAssessment = useCallback(async () => {
    if (studentProgress?.student?.id && subjectId && urlTerm) {
      const dateValue = selectedDate ? selectedDate.format(format) : moment().format(format);
      fetchStudentProjectionAssessment({
        date: dateValue,
        studentId: studentProgress?.student?.id,
        subjectId: subjectId,
        termId: urlTerm,
        classLevelId: urlLevel,
      });
    }
  }, [
    fetchStudentProjectionAssessment,
    selectedDate,
    studentProgress?.student?.id,
    subjectId,
    urlTerm,
    urlLevel,
  ]);

  useEffect(() => {
    onFetchStudentProjectionAssessment();
  }, [onFetchStudentProjectionAssessment]);

  const onSaveStudentProjectionAssessment = (data: SaveStudentAssessmentType) => {
    ValidateAttendanceDate(activities, moment(selectedDate), attendanceConfig?.days)
      .then(async () => {
        if (studentProgress?.student?.id) {
          const payload: StudentProjectionAssessmentRequest = {
            date: selectedDate.format(format),
            general_comments: data?.general_comments,
            pages: data?.pages,
            lines: data?.lines,
            question_answer_request_pairs: data?.questionAnswerPair,
            student_id: studentProgress?.student?.id,
            subject_id: subjectId,
            term_id: urlTerm,
            weekly_assessment_id: data?.weekly_assessment_id,
            revision: data?.revision ? true : false,
            class_level_id: urlLevel,
          };

          const { success } = await postStudentProjectionAssessment(payload);
          if (success) {
            onFetchStudentProjectionAssessment();
          }
        }
      })
      .catch((errorMessage) => {
        const customMessage = (errorMessage as string).replace('attendance', 'assessment');
        Notify(customMessage, { status: 'error' });
      });
  };

  const pageOptions = useMemo(
    () =>
      Array.from({ length: (studentProgress?.total_pages ?? 0) + 1 }, (_, index) => ({
        label: `${index} Page${index + 1 > 1 ? 's' : ''}`,
        value: index,
      })),
    [studentProgress?.total_pages],
  );
  const lineOptions = useMemo(
    () =>
      Array.from({ length: (projectionConfig?.lines_per_page ?? 15) + 1 }, (_, index) => ({
        label: `${index} Line${index + 1 > 1 ? 's' : ''}`,
        value: index,
      })),
    [projectionConfig?.lines_per_page],
  );
  // ######   E N D  :  P R O J E C T I O N   A S S E S S M E N T   Q U E S T I O N   L O G I C

  // HANDLE DELETE ASSESSMENT LOGIC
  const [openDeleteModal, setOpenDeleteModal] = useState<string | boolean>(false);
  const deleteCallback = () => {
    onFetchStudentProjectionAssessment();
  };

  return (
    <Box pad="20px 0">
      <Grid default="auto 2fr max-content">
        <DatePicker
          label="Date"
          value={selectedDate}
          onChange={(value) => handleSelectedDate(value)}
        />
        <Box />
      </Grid>
      <Box>
        {loadingAssessmentSection || loadingStudentAssessment ? (
          <Box align="center">
            <Loader margin="auto" />
          </Box>
        ) : (
          <Tabs padContent="35px 0 0 0">
            {assessmentSection?.map((assSection, assSection_index) => {
              const studentAssessment = studentAssessmentList?.find(
                (item) => item?.weekly_assessment?.id === assSection?.id,
              );
              return (
                <div
                  // @ts-ignore
                  label={assSection?.title}
                  key={assSection?.id}
                  persist={false}
                >
                  <AssessmentSheet
                    studentAssessment={studentAssessment}
                    onSave={onSaveStudentProjectionAssessment}
                    loadingSave={loadingSave}
                    position={assSection_index}
                    pageOptions={pageOptions}
                    lineOptions={lineOptions}
                    dateValue={selectedDate.format('YYYY-MM-DD')}
                    books={books}
                    projectionConfig={projectionConfig}
                    personaList={personaList}
                    deleteAssessment={() =>
                      setOpenDeleteModal(assSection?.id ? assSection?.id : false)
                    }
                  />
                </div>
              );
            })}
          </Tabs>
        )}

        <DeleteAssessmentModal
          open={openDeleteModal ? true : false}
          close={() => setOpenDeleteModal(false)}
          classLevelId={urlLevel}
          date={selectedDate.format('YYYY-MM-DD')}
          studentId={studentProgress?.student?.id}
          subjectId={subjectId}
          weeklyAssessmentId={openDeleteModal}
          callback={() => deleteCallback()}
        />
      </Box>
    </Box>
  );
};

export default RecordAssessment;
