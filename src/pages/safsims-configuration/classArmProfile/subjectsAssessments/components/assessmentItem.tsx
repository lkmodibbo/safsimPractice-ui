import { Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { useEffect, useState } from 'react';
import { returnUpdatedList } from 'utils/utils';
import { ColTotal } from '../../styles';
import { addFunction } from '../assessmentSheet';
import BreakdownItem from './breakdownItem';
import { totalFormatter } from './studentItem';

const formatter = (val) => {
  const arr = String(val).split('.');
  if (arr.length > 1 && arr[1]?.length > 3) {
    return parseFloat(val.toFixed(2));
  } else {
    return val;
  }
};

const AssessmentItem = ({
  assElem,
  assIndex,
  assessments,
  sort,
  editSubject,
  isMobile = false,
  collapse,
  forceAssessmentDisable,
  scoreEntryEnabled,
}) => {
  const [assessment, setAssessment] = useState<any>({});
  // const [total, setTotal] = useState(addFunction(assElem?.breakdown));
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const newAssessmentObj = assessments?.find((a) => a.id === assElem?.assessment?.id);
    setAssessment(newAssessmentObj);
    if (newAssessmentObj?.breakdown) {
      setTotal(totalFormatter(addFunction(newAssessmentObj?.breakdown)));
    }
  }, [assElem?.assessment?.id, assessments]);

  const editAssessment = (breakdown) => {
    const newAssessmentObj = assessments?.find((a) => a.id === assElem?.assessment?.id);
    const newBreakdowns =
      newAssessmentObj?.breakdown &&
      returnUpdatedList(breakdown, newAssessmentObj?.breakdown, 'id');

    let totalScore = 0;
    let totalMax = 0;

    newBreakdowns?.forEach((nb) => {
      totalScore = totalScore + (nb?.student_score || 0);
      totalMax = totalMax + (nb?.score || 0);
    });

    const newTotal = (totalScore / totalMax) * newAssessmentObj?.score;

    const newAssessmentPayload = {
      ...assessment,
      breakdown: newBreakdowns,
      total: Number(newTotal.toFixed(2)),
    };

    setAssessment(newAssessmentPayload);
    setTotal(Number(newTotal.toFixed(2)));
  };

  useEffect(() => {
    editSubject(assessment);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment]);

  const BreakDownArr: any[] = [];

  let totalBreakdownScore = 0;
  let totalBreakdownMax = 0;

  assElem?.breakdowns?.sort(sort)?.map((subElem, subIndex) => {
    const breakdownId = subElem.id;
    const subCount = subElem?.sub_assessment_breakdown_dtos?.length;
    const assessmentBreakdown = assessment?.breakdown?.find((a) => a?.id === breakdownId);

    totalBreakdownMax = totalBreakdownMax + (subElem?.percentage || 0);
    let totalScore = 0;
    let totalMax = 0;

    const SubBreakDownArr: any[] = [];

    subElem?.sub_assessment_breakdown_dtos?.map((subSubElem, subSuIndex) => {
      const subAssessmentBreakdown = assessmentBreakdown?.sub_breakdown_scores?.find(
        (s) => s.id === subSubElem?.id,
      );

      totalScore = totalScore + (subAssessmentBreakdown?.student_score || 0);
      totalMax = totalMax + (subSubElem?.max_score || 0);

      SubBreakDownArr.push(
        <BreakdownItem
          key={`${breakdownId}-${subIndex}-${subSuIndex}`}
          subElem={subSubElem}
          assIndex={assIndex}
          assElem={assElem?.assessment}
          assessments={assessments}
          editAssessment={editAssessment}
          breakdownId={breakdownId}
          studentScore={subAssessmentBreakdown?.student_score}
          subBreakdownId={subSubElem?.id}
          collapse={collapse}
          forceAssessmentDisable={forceAssessmentDisable}
          scoreEntryEnabled={scoreEntryEnabled}
        />,
      );
    });

    if (subCount > 0) {
      const subTotal = (totalScore / (totalMax || 1)) * (subElem?.percentage || 0);

      BreakDownArr.push(
        <>
          {SubBreakDownArr}
          {!isMobile ? (
            <ColTotal close={collapse} className="gb_tar gb_pd gb_print_total">
              {Number(subTotal).toFixed(2) || 0}
            </ColTotal>
          ) : (
            <td style={{ background: `${lighten(0.3, Theme.PrimaryGrey)}` }}>
              <Text bold size="15px">
                {Number(subTotal).toFixed(2) || 0}
              </Text>
            </td>
          )}
        </>,
      );

      totalBreakdownScore = totalBreakdownScore + subTotal;
      return;
    }

    totalBreakdownScore = totalBreakdownScore + assessmentBreakdown?.student_score;

    BreakDownArr.push(
      <BreakdownItem
        key={`${breakdownId}-${subIndex}`}
        subElem={subElem}
        assIndex={assIndex}
        assElem={assElem?.assessment}
        assessments={assessments}
        editAssessment={editAssessment}
        breakdownId={breakdownId}
        studentScore={assessmentBreakdown?.student_score}
        subBreakdownId={null}
        collapse={collapse}
        forceAssessmentDisable={forceAssessmentDisable}
        scoreEntryEnabled={scoreEntryEnabled}
      />,
    );
  });

  const totalBreakdown =
    (totalBreakdownScore / (totalBreakdownMax || 1)) * (assElem?.assessment?.percentage || 0);

  return (
    <>
      {BreakDownArr}
      {!isMobile ? (
        <ColTotal close={collapse} className="gb_tar gb_pd gb_print_total">
          {Number(totalBreakdown)?.toFixed(2) || 0}
        </ColTotal>
      ) : (
        <td style={{ background: `${lighten(0.3, Theme.PrimaryGrey)}` }}>
          <Text bold size="15px">
            {Number(totalBreakdown)?.toFixed(2) || 0}
          </Text>
        </td>
      )}
    </>
  );
};

export default AssessmentItem;
