import { Avatar, Box, Button, Input, Text } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useState } from 'react';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';

import PaperEmpty from 'assets/empty_paper.svg';
import StudentEmpty from 'assets/student.svg';

import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useGradingTermlySettingsGet from 'general-hooks/useGradingTermlySettingsGet';
import {
  EvaluationDto,
  EvaluationItemDto,
  EvaluationScoreRequest,
  StudentEvaluationScoreResponse,
} from 'generated';
import { mobileMaxWidth } from 'utils/utils';
import {
  useEvaluationAssessmentGet,
  useEvalutionTraitScorePost,
} from './hooks/useAssessmentScores';

type TraitAssessmentIProps = {
  studentInfo: any;
  assessmentFormat: EvaluationDto[];
  assessment?: StudentEvaluationScoreResponse | undefined;
  updateStudentAssessmentScore: any;
  onSubmit: any;
  loading: boolean;
  onNext: any;
  onPrevious: any;
  hasNext: boolean;
  hasPrevious: boolean;
};

const EvaluationTraitAssessment = ({
  studentInfo,
  assessmentFormat,
  assessment,
  updateStudentAssessmentScore,
  onSubmit,
  loading,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious,
}: TraitAssessmentIProps) => {
  if (assessmentFormat?.length < 1) {
    return (
      <CustomEmptyState
        image={PaperEmpty}
        title="No Evaluation Trait is configured"
        info="Assign Evaluation traits to the class level grade fomart via the Performance Configuration."
      />
    );
  }

  return (
    <>
      <div className="gb_student">
        <Avatar src={studentInfo?.photo} name={studentInfo?.name} size="45px" round />
        <div>
          <Text bold block size="1.1em">
            {studentInfo?.name}{' '}
          </Text>
          <Text size="0.8em">{studentInfo?.code}</Text>
        </div>
      </div>
      <div className="gb_grade">
        <Box pad="20px">
          {assessmentFormat?.map((trait, index) => {
            const scoreObj = assessment?.evaluation_scores?.find(
              (es) => es?.evaluation_id === trait?.id,
            );
            return (
              <Box key={index} margin="10px 0">
                <Box
                  style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                  borderRadius={Theme.PrimaryRadius}
                >
                  <Box pad="20px" style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}>
                    <Text fontWeight="600" size="18px">
                      {trait?.title}
                    </Text>
                  </Box>
                  <Box pad="20px">
                    {trait?.evaluation_items?.map((item, itemIndex) => {
                      const isActive = scoreObj?.id === item?.id;
                      return (
                        <Button
                          key={itemIndex}
                          color={isActive ? Theme.PrimaryGreen : '#e5e7eb'}
                          style={{
                            margin: ' 0 5px 5px 0',
                            color: isActive ? '#FFFFFF' : Theme.PrimaryFontColor,
                          }}
                          iconLeft={<i className="saf-archive-tick" />}
                          onClick={() => updateStudentAssessmentScore(studentInfo?.id, item)}
                        >
                          {item?.key}: {item?.value}
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            );
          })}
          {/* Save button at the bottom */}
          <Box width="100%" pad="30px 0 0 0" align="center">
            <Button
              progress={loading}
              disabled={loading}
              onClick={() => onSubmit()}
              color={Theme.PrimaryGreen}
              width="200px"
            >
              Save Entries
            </Button>
          </Box>
        </Box>
      </div>
    </>
  );
};

export const EvaluationSheet = ({ subject, students, classInfo }) => {
  const [selectedStudent, setSelectedStudent] = useState<any>({});
  const [search, setSearch] = useState('');

  const [studentAssessment, setStudentAssessment] = useState<StudentEvaluationScoreResponse[]>([]);
  const [evaluationFormats, setEvaluationFormats] = useState<EvaluationDto[]>([]);

  const { fetchStudentsEvaluationAssessment, loading: loadingAssessment } =
    useEvaluationAssessmentGet();
  const { loadingSave, saveEvaluationTraitAsessments } = useEvalutionTraitScorePost();

  const { loading: loadingGrades, gradeSettings } = useGradingTermlySettingsGet({
    termId: classInfo?.term?.term_id,
  });

  const fetchStudentScore = useCallback(
    async (payload) => {
      const { response } = await fetchStudentsEvaluationAssessment(payload);
      setStudentAssessment(response);
    },
    [fetchStudentsEvaluationAssessment],
  );

  // Fetch the Evalution Assessment Breakdown
  useEffect(() => {
    const payload = {
      classLevelId: classInfo?.class_level?.id,
      subjectId: subject?.id,
      termId: classInfo?.term?.term_id,
      armId: classInfo?.arm?.id,
    };

    if (payload?.classLevelId && payload?.subjectId && payload?.termId && payload?.armId) {
      fetchStudentScore(payload);
    }
    setSelectedStudent({});
  }, [
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
    classInfo?.arm?.id,
    fetchStudentScore,
    subject?.id,
  ]);

  // Use Fetched Grade list to create evaluation list.
  useEffect(() => {
    if (gradeSettings?.length > 0) {
      const evaluationItemObject = {};
      gradeSettings?.find((item) => {
        const itemIndex = item?.class_levels?.findIndex(
          (cl) => cl?.class_level_id === classInfo?.class_level?.id,
        );
        if (itemIndex !== -1) {
          item?.evaluations?.forEach((evaluation) => {
            if (evaluation?.id && !evaluationItemObject[evaluation?.id]) {
              evaluationItemObject[evaluation.id] = evaluation;
            }
          });
          return true;
        } else {
          return false;
        }
      });

      const list = Object.entries(evaluationItemObject)?.map((a) => a[1]) as EvaluationDto[];
      setEvaluationFormats(list);
    }
  }, [classInfo?.class_level?.id, gradeSettings]);

  const filteredStudents = students?.filter((item) => {
    if (search) {
      if (item?.name?.includes(search)) {
        return true;
      }
      return false;
    }
    return true;
  });

  // Get the current student index and determine if there are next/previous students
  const currentStudentIndex = filteredStudents?.findIndex(
    (student) => student.id === selectedStudent?.id,
  );
  const hasNextStudent =
    currentStudentIndex !== -1 && currentStudentIndex < filteredStudents?.length - 1;
  const hasPreviousStudent = currentStudentIndex > 0;

  // Functions to navigate to next and previous students
  const goToNextStudent = () => {
    if (hasNextStudent) {
      const nextStudent = filteredStudents[currentStudentIndex + 1];
      setSelectedStudent(nextStudent);
    }
  };

  const goToPreviousStudent = () => {
    if (hasPreviousStudent) {
      const previousStudent = filteredStudents[currentStudentIndex - 1];
      setSelectedStudent(previousStudent);
    }
  };

  const updateStudentAssessmentScore = (studentId: string, score: EvaluationItemDto) => {
    const newList = [...studentAssessment];
    const studentIndex = newList.findIndex((item) => item?.student?.id === studentId);
    if (studentIndex !== undefined && studentIndex > -1) {
      const newObj = newList[studentIndex];
      const scoresIndex = newObj?.evaluation_scores?.findIndex(
        (s) => s?.evaluation_id === score?.evaluation_id,
      );
      if (newObj !== undefined && scoresIndex !== undefined && scoresIndex > -1) {
        if (newObj?.evaluation_scores !== undefined) {
          newObj.evaluation_scores[scoresIndex] = score;
        }
      } else {
        newObj?.evaluation_scores?.push(score);
      }
    } else {
      newList.push({
        arm: classInfo?.arm,
        class_level: classInfo?.class_level,
        evaluation_scores: [score],
        student: selectedStudent,
        subject: subject,
        term: classInfo?.term,
      });
    }
    setStudentAssessment(newList);
  };

  const onSubmit = () => {
    const payload = studentAssessment?.map((item) => ({
      class_level_id: classInfo?.class_level?.id,
      subject_id: subject?.id,
      term_id: classInfo?.term?.term_id,
      arm_id: classInfo?.arm?.id,
      student_id: item?.student?.id,
      scores: item?.evaluation_scores?.map((es) => es?.id),
    })) as EvaluationScoreRequest[];

    saveEvaluationTraitAsessments(payload);
  };

  const assessment = studentAssessment?.find((item) => item?.student?.id === selectedStudent?.id);

  const isMobile = mobileMaxWidth > window?.screen?.width;

  return (
    <Box>
      {isMobile && selectedStudent?.id ? (
        <>
          <div
            onClick={() => setSelectedStudent({})}
            style={{ padding: '10px 0', textDecoration: 'underline' }}
          >
            <i className="saf-arrow-left" style={{ cursor: 'pointer' }} />
            Back to student list
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              margin: '10px 0',
              width: '100%',
            }}
          >
            <div>
              {hasPreviousStudent && (
                <Button
                  color={Theme.PrimaryColor}
                  onClick={goToPreviousStudent}
                  iconLeft={<i className="saf-arrow-left" />}
                  pale
                >
                  Previous
                </Button>
              )}
            </div>
            <div>
              {hasNextStudent && (
                <Button
                  color={Theme.PrimaryColor}
                  onClick={goToNextStudent}
                  iconRight={<i className="saf-arrow-right" />}
                  pale
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        </>
      ) : null}

      <ResultBookLayout>
        <div className="gb_area" style={isMobile ? { gridTemplateColumns: 'auto' } : {}}>
          {isMobile && selectedStudent?.id ? null : (
            <div className="gb_leftpane">
              <div className="gb_title">
                <Input
                  type="search"
                  block
                  placeholder="Search Students"
                  onKeyUp={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="gb_scroll">
                {filteredStudents
                  ?.sort((a, b) => a.name.localeCompare(b.name))
                  ?.map((elem, index) => {
                    return (
                      <StudentBox
                        name={elem.name}
                        // code={elem.code}
                        photo={elem.photo}
                        onClick={() => setSelectedStudent(elem)}
                        active={selectedStudent?.id === elem.id}
                        pale
                        key={index}
                      />
                    );
                  })}
              </div>
            </div>
          )}
          {!isMobile || selectedStudent?.id ? (
            <div className="gb_assess">
              {selectedStudent?.id ? (
                <EvaluationTraitAssessment
                  studentInfo={selectedStudent}
                  assessmentFormat={evaluationFormats}
                  assessment={assessment}
                  updateStudentAssessmentScore={updateStudentAssessmentScore}
                  onSubmit={onSubmit}
                  loading={loadingSave}
                  onNext={goToNextStudent}
                  onPrevious={goToPreviousStudent}
                  hasNext={hasNextStudent}
                  hasPrevious={hasPreviousStudent}
                />
              ) : (
                <CustomEmptyState
                  image={StudentEmpty}
                  title="Select a Student"
                  info="Select a student from the list to the left to view and enter evaluation trait records"
                />
              )}
            </div>
          ) : null}
        </div>
      </ResultBookLayout>
    </Box>
  );
};
