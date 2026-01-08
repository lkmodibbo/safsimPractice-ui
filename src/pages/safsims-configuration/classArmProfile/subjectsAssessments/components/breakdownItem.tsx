import moment from 'moment';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { SelectLevelsAssessments } from 'redux/assessment/selectors';
import { selectClassInfo } from 'redux/configuration/selector';
import { ColCel, ValueCel } from '../../styles';

const BreakdownItem = ({
  assessments,
  assIndex,
  subElem,
  assElem,
  editAssessment,
  breakdownId,
  studentScore,
  subBreakdownId,
  collapse,
  forceAssessmentDisable,
  scoreEntryEnabled,
}) => {
  const [score, setScore] = useState(studentScore);

  const classInfo = useSelector(selectClassInfo);
  const levelAssessments = useSelector(SelectLevelsAssessments);

  const scoreEntryTimeframe =
    classInfo?.class_level &&
    levelAssessments
      .find(({ id }) => id === classInfo?.class_level.id)
      ?.score_entry_timeframes?.find((x) => x.assessment.id === assElem?.id);

  const defaultVal = { start_date: undefined, end_date: undefined };
  const { start_date, end_date } = scoreEntryTimeframe ? scoreEntryTimeframe : defaultVal;
  const startDate = moment(start_date);
  const endDate = moment(end_date);
  const today = moment();

  const isDisabled =
    start_date && end_date ? !today.isBetween(startDate, endDate, 'days', '[]') : true;

  useEffect(() => {
    setScore(studentScore);
  }, [studentScore]);

  const save = () => {
    const student_score = parseFloat(score) ? score : 0;

    const assessmentObj = assessments?.find((a) => a?.id === assElem?.id);
    const newBreakdownObj = assessmentObj?.breakdown?.find((b) => b.id === breakdownId);

    if (subBreakdownId) {
      let total = 0;
      let totalMax = 0;
      const subBreakdownIndex = newBreakdownObj?.sub_breakdown_scores?.findIndex(
        (c) => c.id === subElem.id,
      );

      if (subBreakdownIndex > -1) {
        newBreakdownObj.sub_breakdown_scores[subBreakdownIndex].student_score = student_score;
      } else {
        newBreakdownObj.student_score = Number(newBreakdownObj.student_score || 0) + student_score;
        newBreakdownObj?.sub_breakdown_scores?.push({
          ...subElem,
          score: subElem?.max_score,
          student_score,
        });
      }
      newBreakdownObj.sub_breakdown_scores.forEach((s) => {
        total = total + s.student_score;
        totalMax = totalMax + s.max_score;
      });

      const newValue = (total / totalMax) * newBreakdownObj.score || 0;
      newBreakdownObj['student_score'] = Number(newValue.toFixed(2));
    }

    const breakdown = subBreakdownId
      ? { ...newBreakdownObj }
      : { ...newBreakdownObj, student_score };

    editAssessment(breakdown);
  };

  return (
    <>
      <ColCel as="td" close={collapse}>
        <ValueCel
          type="text"
          value={score}
          onChange={(e) => setScore(e)}
          onKeyUp={save}
          maxValue={subBreakdownId ? subElem?.max_score : subElem?.percentage}
          disabled={
            scoreEntryEnabled === true
              ? isDisabled || assElem?.disabled || forceAssessmentDisable
              : false
          }
          min={0}
          max={subBreakdownId ? subElem?.max_score : subElem?.percentage}
        />
      </ColCel>
    </>
  );
};

export default BreakdownItem;
