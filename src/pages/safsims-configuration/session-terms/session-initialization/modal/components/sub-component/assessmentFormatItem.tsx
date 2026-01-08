import { Box, Select, Text } from '@flexisaf/flexibull2';
import { Progress } from 'components/segmentedProgressbar';
import { Theme } from 'config/theme';
import { darken, lighten } from 'polished';
import React, { useEffect, useState } from 'react';
import { stringToHslColor } from 'utils/utils';
import { IAssessmentSetting, IClassLevelList } from '../interfaces';

interface IProps {
  format: IAssessmentSetting & { order?: number };
  editAssessmentFormat: (data: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
  viewProfile?: any;
  onViewProfile?: any;
}

const AssessmentFormatItem = ({
  format,
  editAssessmentFormat,
  classLevelList,
  setClassLevelList,
}: IProps) => {
  const levels = format.assessment_format.class_levels.map((item) => ({
    ...item,
    label: item.short_name,
    value: item.class_level_id,
  }));
  const [classLevelIds, setClassLevelIds] = useState(levels);

  useEffect(() => {
    const item = {
      ...format,
      assessment_format: {
        ...format.assessment_format,
        class_levels: classLevelIds ? classLevelIds : [],
      },
    };
    editAssessmentFormat(item);

    const newList = classLevelList?.assessmentSettings?.filter(
      ({ class_level_id: id1 }) => !classLevelIds?.some(({ value }) => value && value === id1),
    );
    setClassLevelList((prev) => ({
      ...prev,
      assessmentSettings: newList,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelIds]);

  return (
    <Box>
      <Box
        background="#FFFFFF"
        pad="30px 20px"
        style={{
          borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          border: '1px solid #D8D8E3',
          borderBottom: 'none',
        }}
      >
        <Box
          pad="0 0 20px"
          style={{
            borderBottom: `1px solid ${lighten(0.08, Theme.PrimaryBorderColor)}`,
          }}
        >
          <Text block bold size="14px">
            {' '}
            {format.assessment_format.assessment_format_name}{' '}
          </Text>
        </Box>
        <Box margin="20px 0 0 0">
          <Progress
            options={
              format.assessments_and_breakdowns.length > 0
                ? format.assessments_and_breakdowns.map((breakdown) => ({
                    title: breakdown?.assessment.assessment_name,
                    percent: breakdown?.assessment.percentage,
                    color: darken(
                      0.1,
                      stringToHslColor(breakdown?.assessment.assessment_name, 70, 80),
                    ),
                  }))
                : [
                    {
                      title: 'No assessments found',
                      percent: 0,
                      color: darken(0.1, stringToHslColor('No assessments found', 70, 80)),
                    },
                  ]
            }
          />
        </Box>
      </Box>
      <Box
        pad="20px"
        background="#F7F9FC"
        style={{
          borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
          border: '1px solid #D8D8E3',
          borderTop: 'none',
        }}
      >
        <Select
          label={<Text style={{ textTransform: 'capitalize' }}>Assign Levels</Text>}
          placeholder="Select levels to assign to format"
          isMulti
          spaceTop
          style={{ width: '100%' }}
          value={classLevelIds}
          closeMenuOnSelect={false}
          options={classLevelList.assessmentSettings.filter(({ early_years }) => !early_years)}
          onChange={(x) => {
            const e = x === null ? [] : x;
            setClassLevelIds((prev) => {
              if (prev.length > e.length && prev.length > 0) {
                const newList = prev.filter(
                  ({ class_level_id: id1 }) => !e?.some(({ value }) => value && value === id1),
                );
                setClassLevelList((prevC) => ({
                  ...prevC,
                  assessmentSettings: [...prevC.assessmentSettings, newList[0]],
                }));
              }
              return e;
            });
          }}
        />
      </Box>
    </Box>
  );
};

export default AssessmentFormatItem;
