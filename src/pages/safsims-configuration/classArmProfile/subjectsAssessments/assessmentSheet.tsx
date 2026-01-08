import { Box, Button, DropDown, Grid, Select, Tabs, Text } from '@flexisaf/flexibull2';
import StatusIndicator from 'components/statusIndicator';
import { Theme } from 'config/theme';
import { GradeBookLayout } from 'pages/safsims-configuration/classArmProfile/styles';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Detector } from 'react-detect-offline';
import { deleteStudentFromLocal, setActiveClassInfo } from 'redux/score-entry/actions';
import { SelectActiveClassInfo, SelectScoreList } from 'redux/score-entry/selectors';
import {
  selectCurrentStaffSubjects,
  selectCurrentStaffSupervisor,
  selectCurrentUser,
} from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import PrintHeader from '../../../broadsheet/broadsheets/printHeader';

import PosthogFeedbackWidget from 'components/posthogFeedbackWidget';
import { AssessmentConfigurationDto } from 'generated';
import { useAssessmentBreakdownGet } from 'pages/my-assessment-format/hooks/useAssessmentBreakdown';
import Media from 'react-media';
import { connect, useDispatch, useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { handleFeedBackAction } from 'redux/parent/actions';
import { selectFeedbackModal } from 'redux/parent/selectors';
import { CSAT_ID, school_id } from 'utils/constants';
import { EvaluationSheet } from './evaluationSheet';
import { useEmptyScoreSheet } from './hooks/useEmptyScoreSheet';
import useStudentScores from './hooks/useStudentScores';
import { ScoreSheetMobile, ScoreSheetRefMobile } from './mobileVersion/scoreSheet';
import AssessmentImport from './modal/assessmentImport';
import { ScoreSheet, ScoreSheetRef } from './scoreSheet';
import { SubjectTraitSheet } from './subjectTraitSheet';

const sortByOrder = (a, b) => {
  if (a.order > b.order) {
    return 1;
  }
  if (a.order < b.order) {
    return -1;
  }
  return 0;
};

export const addFunction = (arr) => {
  const scores = arr?.map((x) => x.student_score) ?? [];
  return scores.reduce((total, amount) => {
    const t = total === '' ? 0 : parseFloat(total) ? total : 0;
    const a = amount === '' ? 0 : parseFloat(amount) ? amount : 0;
    return t + a;
  });
};

const AssessmentSheet = (props) => {
  const {
    activeClassInfo,
    staff,
    onClose,
    classInfo,
    levelSubjects,
    activeSubject,
    setClassInfo,
    deleteLocal,
    classMembers,
    localList,
    open,
    staffSubjects,
    scoreEntryTimeframes,
  } = props;
  const [scoresImportModal, setOpenScoresImportModal] = useState<boolean>(false);
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);

  const dispatch = useDispatch();

  const { arm, class_level: classLevel, term } = classInfo;

  const subjectOptions = levelSubjects
    ?.map((item) => {
      return {
        id: item.id,
        value: item.id,
        name: item.subject_name,
        label: item.short_name,
        unit: item.units ? item.units : 0,
        abbrevation: item.abbreviation,
        short_name: item.short_name,
      };
    })
    .filter((x) =>
      staffSubjects.find(
        (y) =>
          y.subject_id === x.id &&
          y?.class_information?.arm?.id === arm?.id &&
          y?.class_information?.class_level?.id === classLevel?.id,
      ),
    );

  const [selectedSubject, setSelectedSubject] = useState({
    ...activeSubject,
    label: activeSubject.short_name,
    value: activeSubject.id,
  });

  // START: HANDLE FEED BACK MODAL
  const feedbackToggle = useSelector(selectFeedbackModal);
  const handleFeedbackToggle = useCallback(
    (bool) => dispatch(handleFeedBackAction(bool)),
    [dispatch],
  );
  const { onOpenFeedback, FeedbackModal } = PosthogFeedbackWidget({
    id: CSAT_ID,
    type: 'CSAT',
    question: 'How satisfied are you with using SAFSIMS?',
  });

  const [showOnce, setShowOnce] = useState<boolean>(false);

  useEffect(() => {
    if (!showOnce && feedbackToggle) {
      onOpenFeedback();
      handleFeedbackToggle(false);
      setShowOnce(true);
    }
  }, [feedbackToggle, onOpenFeedback, handleFeedbackToggle, showOnce]);
  // END: HANDLE FEED BACK MODAL

  // START: HANDLE THE STUDENT SCORE ENTRY
  const [students, setStudents] = useState<any[]>([]);
  const { fetchFromServer, isFetching } = useStudentScores();

  const fetchClassScoreEntry = useCallback(
    async (subjectId) => {
      const { success, students, dbClassInfo } = await fetchFromServer(
        classLevel?.id,
        arm?.id,
        staff?.id,
        term?.term_id,
      );
      if (success) {
        const subjectStudents = students?.filter((s) =>
          s?.subjects?.find((subj) => subj?.id === subjectId),
        );
        setStudents([...subjectStudents]);
      } else {
        //
      }
    },
    [arm?.id, classLevel?.id, fetchFromServer, staff?.id, term?.term_id],
  );

  useEffect(() => {
    fetchClassScoreEntry(selectedSubject?.id);
  }, [selectedSubject?.id, fetchClassScoreEntry]);

  const scoreSaveCallback = () => {
    fetchClassScoreEntry(selectedSubject?.id);
    dispatch(handleFeedBackAction(true));
  };
  // END: HANDLE THE STUDENT SCORE ENTRY

  // START: HANDLE THE ASSESSMENT FORMAT
  const { loadingAssessmentBreakdown, fetchAssessmentBreakdown } = useAssessmentBreakdownGet();
  const [breakdownObj, setBreakdownObj] = useState<AssessmentConfigurationDto>({});
  const fetchBreakdownObj = useCallback(
    async (payload) => {
      const { success, response } = await fetchAssessmentBreakdown(payload);
      setBreakdownObj(response);
    },
    [fetchAssessmentBreakdown],
  );
  // END: HANDLE THE ASSESSMENT FORMAT

  useEffect(() => {
    if (
      classInfo?.arm?.id &&
      classInfo?.class_level?.id &&
      selectedSubject?.id &&
      classInfo?.term?.term_id
    ) {
      const payload = {
        armId: classInfo?.arm?.id,
        classLevelId: classInfo?.class_level?.id,
        subjectId: selectedSubject?.id,
        termId: classInfo?.term?.term_id,
      };
      fetchBreakdownObj(payload);
    }
  }, [
    classInfo?.arm?.id,
    classInfo?.class_level?.id,
    selectedSubject?.id,
    classInfo?.term?.term_id,
    fetchBreakdownObj,
  ]);

  const [useWebSheet, setUseWebSheet] = useState<boolean>(false);

  useEffect(() => {
    if (activeSubject) setSelectedSubject(activeSubject);
  }, [activeSubject, open]);

  // Supervisor logic
  const supervisorClasses = useSelector(selectCurrentStaffSupervisor);
  const isSupervisorClass = !!supervisorClasses?.find(
    (item) => item?.class_level_id === classInfo?.class_level?.id,
  );
  const isSubjectTeacher = !!staffSubjects?.find(
    (s) =>
      s?.subject_id === selectedSubject?.id &&
      s?.class_information?.class_level?.id === classInfo?.class_level?.id &&
      s?.class_information?.arm?.id === classInfo?.arm?.id,
  );

  const forceAssessmentDisable = isSupervisorClass && !isSubjectTeacher;

  const componentRef = useRef();

  const { downloadEmptyScoreSheet } = useEmptyScoreSheet({
    breakdownObj,
    students,
    selectedSubject,
    school_id,
  });

  const handleScoresImportModal = () => {
    setOpenScoresImportModal((open) => !open);
  };

  const scoreSheetRef = useRef<ScoreSheetRef>(null);

  const scoreSheetRefMobile = useRef<ScoreSheetRefMobile>(null);

  const teachers = levelSubjects?.map((item) => {
    return {
      teacher: item?.subject_teachers,
    };
  });

  return (
    <>
      <GradeBookLayout ref={componentRef}>
        <div className="gb_header">
          <Text size="18px" block>
            <i className="saf-book-square" /> RECORD BOOK
          </Text>
          <div className="gb_icon" onClick={() => onClose(false)}>
            &times;
          </div>
        </div>
        <Box pad="20px" className="gb_current">
          <Box pad="10px 0" className="gb_second_header">
            <Grid default="auto max-content" md="auto max-content" lr="auto max-content" sm="1fr">
              <Box pad="10px 20px" vAlign>
                <Text size="18" color={Theme.PrimaryColor} bold>
                  {classLevel?.short_name} {arm?.name}:
                </Text>
                <Text size="18" bold>
                  {' '}
                  {selectedSubject?.label}
                </Text>
              </Box>
              <Grid
                default="max-content 1fr 1fr"
                md="max-content max-content 1fr"
                lr="max-content 1fr 1fr"
                sm="max-content 1fr"
                style={{ alignItems: 'center' }}
              >
                <Box style={{ display: 'flex', alignItems: 'center' }}>
                  <Detector
                    render={({ online }) => (
                      <StatusIndicator
                        color={online ? Theme.PrimaryGreen : Theme.PrimaryRed}
                        label={online ? 'Online' : 'Offline'}
                      />
                    )}
                  />
                </Box>
                <DropDown
                  label={
                    <Button
                      pale
                      color={Theme.PrimaryFontColor}
                      fontColor={Theme.PrimaryFontColor}
                      iconRight={<i className="flexibull-angle-down" />}
                      style={{ width: '100%' }}
                    >
                      Actions
                    </Button>
                  }
                  menuAlign="bottom right"
                >
                  <li
                    onClick={() => {
                      if (window.innerWidth <= 480) {
                        scoreSheetRefMobile?.current?.print();
                      } else {
                        scoreSheetRef?.current?.print();
                      }
                    }}
                    key="text"
                  >
                    <i className="flexibull-download"></i> Download Empty Score Sheet (PDF)
                  </li>

                  <li
                    onClick={() => {
                      downloadEmptyScoreSheet({
                        fileName: `${selectedSubject?.label} Scores sheet`,
                      });
                    }}
                    key="text"
                  >
                    <i className="flexibull-download"></i> Download Empty Score Sheet
                  </li>
                  <li onClick={handleScoresImportModal} key="text">
                    <i className="flexibull-upload"></i> Upload/map score sheet
                  </li>
                </DropDown>
                <Box
                  style={{
                    display: 'flex',
                    gap: '5px',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    position: 'relative',
                    zIndex: 501,
                  }}
                >
                  <Text bold>Subject </Text>
                  <Select
                    spaceleft
                    options={subjectOptions}
                    value={selectedSubject}
                    onChange={(e) => {
                      setSelectedSubject(e);
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
          <PrintHeader />
          <Tabs
            mode="segmented"
            highlightColor={Theme.PrimaryColor}
            color={Theme.PrimaryColor}
            labelColor={Theme.PrimaryColor}
            padContent="10px 0"
          >
            <div
              // @ts-ignore
              label="Score Sheet"
              iconRight={<i className="saf-archive-book" style={{ fontSize: '16px' }} />}
              persist={false}
            >
              <Media query="(max-width: 480px)">
                {(matches) => {
                  return matches ? (
                    <ScoreSheetMobile
                      selectedSubject={selectedSubject}
                      classInfo={classInfo}
                      setStudents={setStudents}
                      forceAssessmentDisable={forceAssessmentDisable}
                      students={students}
                      breakdownObj={breakdownObj}
                      loadingStudents={isFetching}
                      loadingFormat={loadingAssessmentBreakdown}
                      callback={() => scoreSaveCallback()}
                      ref={scoreSheetRefMobile}
                      schoolData={basic_school_information_dto}
                      teachers={teachers}
                    />
                  ) : (
                    <ScoreSheet
                      ref={scoreSheetRef}
                      selectedSubject={selectedSubject}
                      classInfo={classInfo}
                      setStudents={setStudents}
                      forceAssessmentDisable={forceAssessmentDisable}
                      students={students}
                      breakdownObj={breakdownObj}
                      loadingStudents={isFetching}
                      loadingFormat={loadingAssessmentBreakdown}
                      callback={() => scoreSaveCallback()}
                      schoolData={basic_school_information_dto}
                      teachers={teachers}
                    />
                  );
                }}
              </Media>
            </div>
            {!forceAssessmentDisable && basic_school_information_dto?.uses_subject_traits ? (
              <div
                // @ts-ignore
                label="Subject Trait"
                iconRight={<i className="saf-autobrightness" style={{ fontSize: '16px' }} />}
                persist={false}
              >
                <SubjectTraitSheet
                  subject={selectedSubject}
                  students={students}
                  classInfo={classInfo}
                />
              </div>
            ) : null}
            {!forceAssessmentDisable && basic_school_information_dto?.uses_grading_evaluation ? (
              <div
                // @ts-ignore
                label="Evaluation Trait"
                iconRight={<i className="saf-archive-tick" style={{ fontSize: '16px' }} />}
                persist={false}
              >
                <EvaluationSheet
                  subject={selectedSubject}
                  students={students}
                  classInfo={classInfo}
                />
              </div>
            ) : null}
          </Tabs>
        </Box>
      </GradeBookLayout>
      <FeedbackModal />

      <AssessmentImport
        open={scoresImportModal}
        assessmentConfig={breakdownObj}
        students={students}
        classInfo={classInfo}
        selectedSubject={selectedSubject}
        close={handleScoresImportModal}
        scoreSaveCallback={scoreSaveCallback}
      />
    </>
  );
};

const mapStateToProps = createStructuredSelector({
  activeClassInfo: SelectActiveClassInfo,
  staff: selectCurrentUser,
  localList: SelectScoreList,
  staffSubjects: selectCurrentStaffSubjects,
  feedbackToggle: selectFeedbackModal,
});

const mapDispatchToProps = (dispatch) => ({
  setClassInfo: (data) => dispatch(setActiveClassInfo(data)),
  deleteLocal: (data) => dispatch(deleteStudentFromLocal(data)),
  handleFeedbackToggle: (bool) => dispatch(handleFeedBackAction(bool)),
});

export default connect(mapStateToProps, mapDispatchToProps)(AssessmentSheet);
