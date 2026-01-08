import { Button, Notify, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useCallback, useEffect, useState } from 'react';
import httpClient from 'utils/http-client';
import { returnUpdatedList } from 'utils/utils';
import AssessmentTimeFrameItem from './assessmentTimeFrameItem';

const TimeFrameItem = ({ level, currentRow, index, click, term_id, isEdit }) => {
  const [assessments, setAssessments] = useState(level.assessments);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setAssessments(level.assessments);
  }, [level]);

  const updateAssessment = useCallback(
    (item) => {
      const newList = returnUpdatedList(item, assessments, 'id');
      setAssessments(newList);
    },
    [assessments],
  );

  const saveTimeFrame = async () => {
    try {
      if (assessments.find((x) => x.startDate === '' || x.endDate === '')) {
        Notify('Please fill all fields for each assessment.', {
          status: 'error',
        });
      } else {
        setLoading(true);
        const data = assessments.map((x) => ({
          class_level_id: level.id,
          term_id,
          start_date: x.startDate,
          end_date: x.endDate,
          assessment_id: x.id,
        }));
        if (isEdit) {
          const response = await httpClient.put('/score-entry-timeframe', {
            timeframes: data,
          });
        } else {
          const response = await httpClient.post('/score-entry-timeframe', {
            timeframes: data,
          });
        }
        setLoading(false);
        Notify(`Score timeframe for ${level.short_name} was saved successfully.`);
      }
    } catch (err) {
      setLoading(false);
      Notify(err?.message, { status: 'error' });
    }
  };

  return (
    <>
      <tr onClick={click}>
        <td>
          <Text bold block size="12px">
            {' '}
            {level.short_name}{' '}
          </Text>
          <Text size="10px" color={Theme.PrimaryGrey}>
            {level.name}
          </Text>
        </td>
        {assessments.map((a) => {
          return (
            <td>
              <AssessmentTimeFrameItem
                key={a.id}
                disabled={currentRow !== index}
                assessment={a}
                updateAssessment={updateAssessment}
              />
            </td>
          );
        })}
        <td>
          <Button
            onClick={saveTimeFrame}
            progress={loading}
            disabled={currentRow !== index}
            color={Theme.PrimaryFontColor}
            height={35}
          >
            <Text size="10px">Update entry timeframe</Text>
          </Button>
        </td>
      </tr>
    </>
  );
};

export default TimeFrameItem;
