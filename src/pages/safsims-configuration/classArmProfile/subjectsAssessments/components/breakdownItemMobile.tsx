import moment from 'moment';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { SelectLevelsAssessments } from 'redux/assessment/selectors';
import { selectClassInfo } from 'redux/configuration/selector';
import { ColCelMobile, ValueCel } from '../../styles';

const BreakdownItemMobile = ({ subElem, assElem, editAssessment }) => {
  const [score, setScore] = useState(subElem?.student_score);

  const classInfo = useSelector(selectClassInfo);
  const levelAssessments = useSelector(SelectLevelsAssessments);

  const scoreEntryTimeframe =
    classInfo?.class_level &&
    levelAssessments
      .find(({ id }) => id === classInfo?.class_level.id)
      ?.score_entry_timeframes?.find((x) => x.assessment.id === assElem?.id);

  const start_date = scoreEntryTimeframe?.start_date;
  const end_date = scoreEntryTimeframe?.end_date;
  const startDate = moment(start_date);
  const endDate = moment(end_date);
  const today = moment();

  const isDisabled = !scoreEntryTimeframe || !today.isBetween(startDate, endDate, 'days', '[]');

  useEffect(() => {
    setScore(subElem.student_score);
  }, [subElem]);

  const save = () => {
    const student_score = parseFloat(score) ? score : 0;
    const breakdown = { ...subElem, student_score };
    editAssessment(breakdown);
  };

  return (
    <tr>
      <td>{subElem.name}</td>
      <ColCelMobile>
        <ValueCel
          type="text"
          value={score}
          onChange={(e) => setScore(e)}
          onKeyUp={save}
          maxValue={subElem.score}
          disabled={isDisabled || assElem?.disabled}
          min={0}
          max={subElem.score}
        />
      </ColCelMobile>
    </tr>
  );
};

export default BreakdownItemMobile;
