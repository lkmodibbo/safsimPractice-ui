import { Box, Grid, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { IClassLevelList, IGradeSetting, IlevelProps } from '../interfaces';

const Grade = styled(Box)`
  padding: 5px 0;
  display: flex;
  margin-bottom: 20px;
`;

interface IProps {
  gradeGroup: IGradeSetting & { order?: number };
  editFormat: (item: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
}

const GradeFormatItems = ({
  gradeGroup,
  classLevelList,
  editFormat,
  setClassLevelList,
}: IProps) => {
  const levels = gradeGroup?.class_levels?.map((item) => ({
    ...item,
    label: item.short_name,
    value: item.class_level_id,
  }));

  const [classLevelIds, setClassLevelIds] = useState<IlevelProps[]>(levels || []);

  useEffect(() => {
    const item = {
      ...gradeGroup,
      class_levels: classLevelIds ? classLevelIds : [],
    };
    editFormat(item);
    const newList = classLevelList.gradeSettings.filter(
      ({ class_level_id: id1 }) =>
        !(classLevelIds || [])?.some(({ value }) => value && value === id1),
    );
    setClassLevelList((prev) => ({
      ...prev,
      gradeSettings: newList,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelIds]);

  return (
    <>
      <Box round="high">
        <Box
          background="#FFFFFF"
          style={{
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            border: '1px solid #D8D8E3',
            borderBottom: 'none',
          }}
        >
          <Box
            pad="20px"
            style={{
              borderBottom: `1px solid ${lighten(0.08, Theme.PrimaryBorderColor)}`,
            }}
          >
            <Text bold size="14px">
              {gradeGroup.group_name}
            </Text>
          </Box>
          <Box pad="30px 20px">
            <Grid default="1fr 1fr">
              {gradeGroup?.grades.map((grade, index) => (
                <Grade style={{ display: 'flex', alignItems: 'center' }}>
                  <Box
                    width="35px"
                    height="35px"
                    display="flex"
                    margin="0 10px 0 0"
                    style={{
                      border: `1px solid ${grade.color || Theme.PrimaryGreen}`,
                      borderRadius: '100px',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text bold color={grade.color || Theme.PrimaryGreen}>
                      {grade?.letter_grade}
                    </Text>
                  </Box>
                  <Box>
                    <Text bold block>
                      {grade?.remark}
                    </Text>
                    <Text size="10px"> {`(${grade?.start_range} - ${grade?.end_range})`} </Text>
                  </Box>
                </Grade>
              ))}
            </Grid>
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
            options={classLevelList?.gradeSettings?.filter(({ early_years }) => !early_years)}
            onChange={(x) => {
              const e = x === null ? [] : x;
              setClassLevelIds((prev) => {
                if (prev?.length > e?.length && prev?.length > 0) {
                  const newList = prev?.filter(
                    ({ class_level_id: id1 }) => !e?.some(({ value }) => value && value === id1),
                  );
                  setClassLevelList((prevC) => ({
                    ...prevC,
                    gradeSettings: [...prevC.gradeSettings, newList[0]],
                  }));
                }
                return e;
              });
            }}
          />
        </Box>
      </Box>
    </>
  );
};

export default GradeFormatItems;
