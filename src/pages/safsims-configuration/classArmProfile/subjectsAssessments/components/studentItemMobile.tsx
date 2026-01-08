import React, { useCallback, useEffect, useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import { StudentBox } from '../../styles';
import StudentSheet from '../mobileVersion/studentSheet';

const add = (arr) => {
  const assessments = arr.map((x) => x.total);
  return assessments.reduce((total, amount) => {
    const t = total === '' ? 0 : parseFloat(total) ? total : 0;
    const a = amount === '' ? 0 : parseFloat(amount) ? amount : 0;
    return t + a;
  });
};

const StudentItemMobile = ({
  studElem,
  subjectId,
  updateStudentScore,
  sort,
  assessments,
  conflicts,
  handleConflict,
  activeConflict,
  hideAssessForm,
  showAssessForm,
  selectedStudent,
  setSelectedStudent,
  publishLocalData,
  buttonLoading,
  studIndex,
  students,
}) => {
  const subJ = studElem.subjects.find(({ id }) => id === subjectId);
  const subjectComment = subJ?.subject_comment;

  const [subject, setSubject] = useState(subJ);
  const [comment, setComment] = useState(subjectComment);
  const [total, setTotal] = useState('');

  useEffect(() => {
    if (!subject && studElem && subjectId) {
      const subJ = studElem.subjects.find(({ id }) => id === subjectId);
      setSubject(subJ);
    }
  }, [subject, studElem, subjectId]);

  useEffect(() => {
    if (subject) {
      setTotal(add(subject.assessments));
    }
  }, [subject]);

  const studConflict = conflicts.find(
    ({ student, subject }) => student.id === studElem.id && subject.id === subjectId,
  );
  const [studentConflict, setStudentConflict] = useState(studConflict);
  const showConflict = () => handleConflict(studentConflict);

  useEffect(() => {
    const con = conflicts.find(
      ({ student, subject }) => student.id === studElem.id && subject.id === subjectId,
    );
    if (con) setStudentConflict(con);
  }, [conflicts, studElem, subjectId]);

  useEffect(() => {
    setComment(subjectComment);
  }, [subjectComment]);

  const editSubject = useCallback(
    (assessment) => {
      const newAssessments = returnUpdatedList(assessment, subject.assessments, 'id');
      setSubject({ ...subject, assessments: newAssessments });
    },
    [subject],
  );

  useEffect(() => {
    if (subject) {
      const newSubjects = returnUpdatedList(subject, studElem.subjects, 'id');
      updateStudentScore({
        ...studElem,
        subjects: newSubjects,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject]);

  return (
    <>
      {!hideAssessForm ? (
        <React.Fragment>
          <div className="gb_scroll">
            <StudentBox
              hasConflict={studentConflict}
              handleConflict={showConflict}
              name={studElem.name}
              code={studElem.code}
              photo={studElem.photo}
              pale
              noHover
              onClick={() => {
                setSelectedStudent(studElem.id);
                showAssessForm(!hideAssessForm);
              }}
            />
          </div>
        </React.Fragment>
      ) : (
        studElem.id === selectedStudent && (
          <StudentSheet
            name={studElem.name}
            code={studElem.code}
            photo={studElem.photo}
            assessments={subject?.assessments}
            editSubject={editSubject}
            sort={sort}
            close={() => {
              setSelectedStudent(undefined);
              showAssessForm(false);
            }}
            total={total}
            comment={comment}
            setComment={setComment}
            subject={subject}
            setSubject={setSubject}
            publishLocalData={publishLocalData}
            buttonLoading={buttonLoading}
          />
        )
      )}
    </>
  );
};

export default StudentItemMobile;
