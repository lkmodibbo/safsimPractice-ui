import { Box, Button, Text, Tooltip, Tooltiptext } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useMemo, useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import { CommentCol, StudentBox } from '../../styles';
import AIComments from './AIcomment_signleStudent';
import AssessmentItem from './assessmentItem';

const add = (arr) => {
  const assessments = arr?.map((x) => x.total) ?? [0, 0];
  return assessments.reduce((total, amount) => {
    const t = total === '' ? 0 : parseFloat(total) ? total : 0;
    const a = amount === '' ? 0 : parseFloat(amount) ? amount : 0;
    return t + a;
  });
};

export const totalFormatter = (val) => {
  const arr = String(val).split('.');
  if (arr.length > 1 && arr[1]?.length > 3) {
    return parseFloat(val.toFixed(2));
  } else {
    return val;
  }
};

const StudentItem = ({
  studElem,
  subjectId,
  updateStudentScore,
  sort,
  collapseComment,
  conflicts,
  handleConflict,
  activeConflict,
  breakdownObj,
  collapse,
  forceAssessmentDisable,
  generateSingleAIComment,
  loadingComment,
  AIComment,
  resetComment,
  updateComment,
  scoreEntryEnabled,
}) => {
  const sortedAssessmentBreakDown = breakdownObj?.assessments_and_breakdowns?.sort((a, b) => {
    if ((a?.assessment?.assessment_order || 0) > (b?.assessment?.assessment_order || 0)) {
      return 1;
    }
    if ((a?.assessment?.assessment_order || 0) < (b?.assessment?.assessment_order || 0)) {
      return -1;
    }
    return 0;
  });

  const subJ = useMemo(
    () => studElem?.subjects?.find(({ id }) => id === subjectId),
    [studElem?.subjects, subjectId],
  );

  const studElemSubjects = useMemo(() => studElem.subjects, [studElem]);
  const subjectComment = subJ?.subject_comment;

  const [subject, setSubject] = useState(subJ);
  const [comment, setComment] = useState(subjectComment);
  const [total, setTotal] = useState('');

  const [AImodal, setAImodal] = useState(false);

  const studentAssessment = subject?.assessments;

  useEffect(() => {
    if (subject) {
      setTotal(totalFormatter(add(subject?.assessments)));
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
  }, [conflicts, studElem?.id, subjectId]);

  useEffect(() => {
    setSubject(subJ);
  }, [subJ]);

  useEffect(() => {
    setComment(subjectComment);
  }, [subjectComment]);

  const editSubject = (assessment) => {
    if (assessment) {
      const newAssessments =
        studentAssessment && returnUpdatedList(assessment, studentAssessment, 'id');
      setSubject({ assessments: newAssessments });
    }
  };

  useEffect(() => {
    if (subject) {
      const newSubjects = studElemSubjects && returnUpdatedList(subject, studElemSubjects, 'id');
      updateStudentScore({
        ...studElem,
        subjects: newSubjects,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subject]);

  const calculateTotal = () => {
    let assTotal = 0;

    studentAssessment?.forEach((item) => {
      let subTotal = 0;
      let subMax = 0;
      item?.breakdown?.forEach((b) => {
        subTotal = subTotal + (Number(b?.student_score || 0) || 0);
        subMax = subMax + (Number(b?.score || 0) || 0);
      });
      assTotal = assTotal + Number((subTotal / (subMax || 1)) * (item?.score || 1));
    });

    return Number(assTotal).toFixed(2);
  };

  const calculateMaxTotal = () => {
    let maxTotal = 0;

    studentAssessment?.forEach((item) => {
      maxTotal = maxTotal + item.score;
    });

    return Number(maxTotal).toFixed(2);
  };

  const saveComment = (data) => {
    setComment(data);
    setAImodal(false);
    updateComment(data, subjectId, studElem?.id);
    resetComment();
  };

  const charLimit = 700;

  const handleCommentChange = (e) => {
    const newText = e?.target?.value;
    const newCharCount = newText.length;

    if (newCharCount <= charLimit) {
      setComment(newText);
    } else return;
  };

  return (
    <>
      <tr>
        <td className="stick">
          <StudentBox
            hasConflict={studentConflict}
            handleConflict={showConflict}
            name={studElem.name}
            code={studElem.code}
            photo={studElem.photo}
            pale
            noHover
          />

          <div className="show_on_print">
            <Text bold block>
              {studElem.name}
            </Text>
            <Text size="0.8em">{studElem.code}</Text>
          </div>
        </td>

        {sortedAssessmentBreakDown?.map((elem, index) => {
          const isCollapse = elem?.assessment?.id ? collapse[elem?.assessment?.id] : false;
          return (
            <AssessmentItem
              assElem={elem}
              assIndex={index}
              assessments={studentAssessment}
              editSubject={editSubject}
              sort={sort}
              key={index}
              collapse={isCollapse}
              forceAssessmentDisable={forceAssessmentDisable}
              scoreEntryEnabled={scoreEntryEnabled}
            />
          );
        })}

        <td className="gb_total gb_tar gb_pd gb_print_total">{calculateTotal()}</td>
        <CommentCol close={collapseComment}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <input
              value={comment}
              onChange={handleCommentChange}
              onBlur={() => {
                if (typeof comment === 'string') {
                  updateComment(comment, subjectId, studElem?.id);
                }
              }}
              type="text"
            />
            <Tooltip style={{ width: '100%' }}>
              <Button
                icon={<i className="saf-refresh" />}
                color={Theme.PrimaryBackground}
                fontColor={Theme.PrimaryFontColor}
                onClick={() => {
                  generateSingleAIComment(studElem.id);
                  setAImodal(true);
                }}
              />
              <Tooltiptext top>
                <Text size={Theme.Small}>Generate comment</Text>
              </Tooltiptext>
            </Tooltip>
          </div>
          <Box align="right" margin="0 10px">
            <span>
              <i>
                {comment?.length}/{charLimit}
              </i>
            </span>
          </Box>
        </CommentCol>
      </tr>

      <AIComments
        open={AImodal}
        close={() => setAImodal(false)}
        studElem={studElem}
        calculateTotal={calculateTotal}
        calculateMaxTotal={calculateMaxTotal}
        generateSingleAIComment={generateSingleAIComment}
        loadingComment={loadingComment}
        comment={AIComment}
        saveComment={saveComment}
      />
    </>
  );
};

export default StudentItem;
