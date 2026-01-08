import { Avatar, Box, Button, Input, Notify, Text } from '@flexisaf/flexibull2';
import { useCallback, useEffect, useState } from 'react';
import { StudentBox } from '../styles';
import { ResultBookLayout } from '../styles/result';

import PaperEmpty from 'assets/empty_paper.svg';
import StudentEmpty from 'assets/student.svg';

import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import {
  ClassLevelSubjectTraitsResponse,
  SkillRatingDefinitionDto,
  SubjectTraitAssessmentRequest,
  SubjectTraitAssessmentResponse,
  SubjectTraitLiteDto,
  SubjectTraitSkillRatingDefinitionDto,
} from 'generated';
import { mobileMaxWidth } from 'utils/utils';
import {
  useSubjectTraitAssessmentGet,
  useSubjectTraitScorePost,
} from './hooks/useAssessmentScores';

type TraitAssessmentIProps = {
  studentInfo: any;
  assessmentFormat: ClassLevelSubjectTraitsResponse;
  assessment?: SubjectTraitAssessmentResponse | undefined;
  updateStudentAssessmentScore: any;
  updateStudentAssessmentComment: any;
  onSubmit: any;
  loading: boolean;
  onNext: any;
  onPrevious: any;
  hasNext: boolean;
  hasPrevious: boolean;
};

const TraitAssessment = ({
  studentInfo,
  assessmentFormat,
  assessment,
  updateStudentAssessmentScore,
  updateStudentAssessmentComment,
  onSubmit,
  loading,
  onNext,
  onPrevious,
  hasNext,
  hasPrevious,
}: TraitAssessmentIProps) => {
  const { skill_rating_definitions, subject_traits } = assessmentFormat;

  const handleSelect = (rate: SkillRatingDefinitionDto, trait: SubjectTraitLiteDto) => {
    const currentScore = assessment?.scores?.find(
      (s) => s?.subject_trait?.id === trait?.id && s?.id === rate?.id,
    );

    if (currentScore) {
      // Deselect by clearing the score
      updateStudentAssessmentScore(studentInfo?.id, {
        ...currentScore,
        skill_rating_definition_id: null,
        skill_rating: null,
        rating: null,
        remark: null,
        id: null,
      });
    } else {
      // Select by setting the score
      const scores = {
        color: rate?.color,
        rating: rate?.rating,
        rating_order: rate?.rating_order,
        remark: rate?.remark,
        skill_rating: rate?.skill_rating,
        skill_rating_definition_id: rate?.id,
        subject_trait: trait,
        id: rate?.id,
      };
      updateStudentAssessmentScore(studentInfo?.id, scores);
    }
  };

  const handleComment = (e) => {
    e?.stopPropagation();
    updateStudentAssessmentComment(studentInfo?.id, e?.target?.value);
  };

  if (subject_traits === undefined) {
    return (
      <CustomEmptyState
        image={PaperEmpty}
        title="No Subject Trait is configured"
        info="Assign subject traits to this subject via the Performance Configuration."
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
          {subject_traits?.map((trait, index) => {
            const scoreObj = assessment?.scores?.find((s) => s?.subject_trait?.id === trait?.id);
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
                    {skill_rating_definitions?.map((rate, rateIndex) => {
                      const isActive = scoreObj?.id === rate?.id; // TODO: Update logic to use id for check
                      return (
                        <Button
                          key={rateIndex}
                          color={isActive ? Theme.PrimaryGreen : '#e5e7eb'}
                          style={{
                            margin: ' 0 5px 5px 0',
                            color: isActive ? '#FFFFFF' : Theme.PrimaryFontColor,
                          }}
                          iconLeft={<i className="saf-archive-tick" />}
                          onClick={() => handleSelect(rate, trait)}
                        >
                          {rate?.remark}
                        </Button>
                      );
                    })}
                  </Box>
                </Box>
              </Box>
            );
          })}

          <Box width="100%" pad="40px 0 0 0">
            <Input
              block
              label="Comment"
              placeholder="Enter comment..."
              value={assessment?.comments ?? ''}
              type="text"
              onChange={(e) => handleComment(e)}
            />
          </Box>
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

export const SubjectTraitSheet = ({ subject, students, classInfo }) => {
  const [selectedStudent, setSelectedStudent] = useState<any>({});
  const [search, setSearch] = useState('');
  const [assessmentFormat, setAssessmentFormat] = useState<ClassLevelSubjectTraitsResponse>({});
  const [studentAssessment, setStudentAssessment] = useState<SubjectTraitAssessmentResponse[]>([]);

  const { fetchSubjectTraitAssessmentFormat, fetchStudentAssessment, loading } =
    useSubjectTraitAssessmentGet();

  const { loadingSave, saveSubjectTraitAsessments } = useSubjectTraitScorePost();

  const fetchAssessmentFormat = useCallback(
    async (payload) => {
      const { response } = await fetchSubjectTraitAssessmentFormat(payload);
      setAssessmentFormat(response);
    },
    [fetchSubjectTraitAssessmentFormat],
  );

  const fetchStudentScore = useCallback(
    async (payload) => {
      const { response } = await fetchStudentAssessment(payload);
      setStudentAssessment(response);
    },
    [fetchStudentAssessment],
  );

  useEffect(() => {
    // Fetch the Subject Assessment Breakdown
    const payload = {
      classLevelId: classInfo?.class_level?.id,
      subjectId: subject?.id,
      termId: classInfo?.term?.term_id,
    };

    if (payload?.classLevelId && payload?.subjectId && payload?.termId) {
      fetchAssessmentFormat(payload);
      if (classInfo?.arm?.id) {
        fetchStudentScore({ ...payload, armId: classInfo?.arm?.id });
      }
    }
    setSelectedStudent({});
  }, [
    classInfo?.class_level?.id,
    classInfo?.term?.term_id,
    classInfo?.arm?.id,
    fetchAssessmentFormat,
    fetchStudentScore,
    subject?.id,
  ]);

  const filteredStudents = students?.filter((item) => {
    if (search) {
      if (item?.name?.includes(search)) {
        return true;
      }
      return false;
    }
    return true;
  });

  const currentStudentIndex = filteredStudents?.findIndex(
    (student) => student.id === selectedStudent?.id,
  );
  const hasNextStudent =
    currentStudentIndex !== -1 && currentStudentIndex < filteredStudents?.length - 1;
  const hasPreviousStudent = currentStudentIndex > 0;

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

  const updateStudentAssessmentScore = (studentId, score: SubjectTraitSkillRatingDefinitionDto) => {
    const newList = [...studentAssessment];
    const studentIndex = newList.findIndex((item) => item?.student_id === studentId);
    if (studentIndex !== undefined && studentIndex > -1) {
      const newObj = newList[studentIndex];
      const scoresIndex = newObj?.scores?.findIndex(
        (s) => s?.subject_trait?.id === score?.subject_trait?.id,
      );

      if (newObj !== undefined && scoresIndex !== undefined && scoresIndex > -1) {
        if (newObj?.scores !== undefined) {
          newObj.scores[scoresIndex] = score;
        }
      } else {
        newObj?.scores?.push(score);
      }

      newList[studentIndex] = newObj;
    } else {
      newList.push({
        student_id: studentId,
        scores: [score],
        comments: '',
      });
    }

    setStudentAssessment(newList);
  };

  const updateStudentAssessmentComment = (studentId: string, comment: string) => {
    const newList = [...studentAssessment];
    const studentIndex = newList.findIndex((item) => item?.student_id === studentId);
    if (studentIndex !== undefined && studentIndex > -1) {
      const newObj = newList[studentIndex];
      newObj['comments'] = comment;

      newList[studentIndex] = newObj;
    } else {
      newList.push({
        student_id: studentId,
        scores: [],
        comments: comment,
      });
    }
    setStudentAssessment(newList);
  };

  const onSubmit = () => {
    const studentDetail = studentAssessment?.find(
      (item) => item.student_id === selectedStudent?.id,
    );

    if (studentDetail?.student_id) {
      const payload = {
        student_id: studentDetail?.student_id,
        scores: studentDetail?.scores
          ?.filter((s) => s?.subject_trait?.subject?.id === subject?.id)
          ?.map((s) => ({
            skill_rating_definition_id: s?.id,
            subject_trait_id: s?.subject_trait?.id,
          })),
        comments: studentDetail?.comments,
      } as SubjectTraitAssessmentRequest;

      saveSubjectTraitAsessments(
        {
          termId: classInfo?.term?.term_id,
          request: payload,
        },
        () => {
          Notify('Successfully saved the subject trait.', { status: 'success' });
          fetchStudentScore({
            ...payload,
            armId: classInfo?.arm?.id,
            classLevelId: classInfo?.class_level?.id,
            subjectId: subject?.id,
            termId: classInfo?.term?.term_id,
          });
        },
      );
    } else {
      Notify('No Assessment entered for this particular student', { status: 'warning' });
    }
  };

  const assessment = studentAssessment?.find((item) => item?.student_id === selectedStudent?.id);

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
                <TraitAssessment
                  studentInfo={selectedStudent}
                  assessmentFormat={assessmentFormat}
                  assessment={assessment}
                  updateStudentAssessmentScore={updateStudentAssessmentScore}
                  updateStudentAssessmentComment={updateStudentAssessmentComment}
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
                  info="Select a student from the list to the left to view and enter subject trait records"
                />
              )}
            </div>
          ) : null}
        </div>
      </ResultBookLayout>
    </Box>
  );
};
