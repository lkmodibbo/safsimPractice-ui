import { Box, Button, Grid, Input, Select, Text } from '@flexisaf/flexibull2';
import Skeletonloader from 'components/SkeletonLoader';
import { Theme } from 'config/theme';
import { GradeBookLayout } from 'pages/safsims-configuration/classArmProfile/styles';
import React, { useEffect, useState } from 'react';
import StudentItemMobile from '../components/studentItemMobile';

const MobileAssessmentSheet = (props) => {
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
    updateScores,
    open,
    staffSubjects,
    scoreEntryTimeframes,
    assessments,
    updateStudentScore,
    students,
    display,
    sort,
    handleConflict,
    conflicts,
    activeConflict,
    subjectOptions,
    setSelectedSubject,
    selectedSubject,
    publishLocalData,
    buttonLoading,
    loading,
    changeView,
  } = props;
  const [hideAssessForm, showAssessForm] = useState(false);
  const { arm, class_level: classLevel, term } = classInfo;
  const [selectedStudent, setSelectedStudent] = useState<string | undefined>(undefined);

  const [query, setQuery] = useState<string>('');
  const [studentsToDisplay, setStudentsToDisplay] = useState(students);

  useEffect(() => {
    setStudentsToDisplay(students);
  }, [students]);

  const handleSearch = (e) => {
    const val = e.target.value.toLowerCase();
    setQuery(val);
    const list = students.filter((student) => {
      const nameMatch = student.name.toLowerCase().includes(val);
      const codeMatch = student.code.toLowerCase().includes(val);
      return nameMatch || codeMatch;
    });
    setStudentsToDisplay(list);
  };

  const [activeIndex, setActiveIndex] = useState(0);
  const sortedStudentView = studentsToDisplay.sort(sort);

  const handleNext = () => {
    const len = sortedStudentView.length || 0;
    if (activeIndex < len - 1) {
      setSelectedStudent(sortedStudentView[activeIndex + 1]?.id);
      setActiveIndex((prev) => prev + 1);
    }
  };
  const handlePrevious = () => {
    if (activeIndex > 0) {
      setSelectedStudent(sortedStudentView[activeIndex - 1]?.id);
      setActiveIndex((prev) => prev - 1);
    }
  };

  return (
    <>
      <GradeBookLayout>
        <div className="gb_header">
          <Text size="18px" block>
            <i className="saf-book-saved" style={{ fontSize: '18px' }} /> RECORD BOOK
          </Text>
          <div className="gb_icon" onClick={() => onClose(false)}>
            &times;
          </div>
        </div>
        <Box pad="20px" className="gb_current">
          <Grid default="auto max-content max-content" alignItems="center">
            <div>
              <Text size="16px" color={Theme.PrimaryColor}>
                {classLevel?.short_name} {arm?.name}:
              </Text>{' '}
              <Text size="16px">{selectedSubject?.label}</Text>
            </div>
            <div>Select Subject</div>
            <div>
              <Select
                height={34}
                spaceleft
                options={subjectOptions}
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e);
                }}
              />
              <Button pale spaceLeft="70px" height={35} onClick={changeView}>
                {' '}
                Use web view{' '}
              </Button>
            </div>
          </Grid>
        </Box>
        <div className="gb_area">
          <Box width="100vw">
            <React.Fragment>
              <div className="gb_title" style={{ width: '97%' }}>
                <Text size="14px">Students</Text>
                {!hideAssessForm ? null : (
                  <div>
                    {' '}
                    <Button
                      onClick={handlePrevious}
                      pale
                      color="rgba(0, 0, 0, 0)"
                      fontColor={Theme.PrimaryGrey}
                      iconLeft={<i className="flexibull-left" />}
                    >
                      Previous
                    </Button>
                    <Button
                      onClick={handleNext}
                      pale
                      color="rgba(0, 0, 0, 0)"
                      fontColor={Theme.PrimaryColor}
                      iconRight={<i className="flexibull-right" />}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </div>
              <div className="gb_search" style={{ width: '97%' }}>
                <Input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    handleSearch(e);
                  }}
                  block
                  placeholder="Search Students"
                  style={{ width: '100%' }}
                />
              </div>

              {loading ? (
                <Skeletonloader />
              ) : (
                display &&
                sortedStudentView.map((studElem, studIndex) => {
                  return (
                    <StudentItemMobile
                      studElem={studElem}
                      subjectId={selectedSubject?.id}
                      sort={sort}
                      key={studIndex}
                      studIndex={studIndex}
                      students={sortedStudentView}
                      updateStudentScore={updateStudentScore}
                      assessments={assessments}
                      conflicts={conflicts}
                      activeConflict={activeConflict}
                      handleConflict={handleConflict}
                      hideAssessForm={hideAssessForm}
                      showAssessForm={showAssessForm}
                      selectedStudent={selectedStudent}
                      setSelectedStudent={(id) => {
                        setSelectedStudent(id);
                        setActiveIndex(studIndex);
                      }}
                      publishLocalData={publishLocalData}
                      buttonLoading={buttonLoading}
                    />
                  );
                })
              )}
            </React.Fragment>
          </Box>
        </div>
      </GradeBookLayout>
    </>
  );
};

export default MobileAssessmentSheet;
