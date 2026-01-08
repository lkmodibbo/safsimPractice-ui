import { Box, Select, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import React, { useEffect, useState } from 'react';
import { IClassLevelList, IEarlyYearsSetting } from '../interfaces';

interface IProps {
  item: IEarlyYearsSetting & { order?: number };
  editFormat: (item: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
}

const EarlyYearsItem = ({ item, editFormat, classLevelList, setClassLevelList }: IProps) => {
  const levels = item.class_levels.map((item) => ({
    ...item,
    label: item.short_name,
    value: item.class_level_id,
  }));

  const [classLevelIds, setClassLevelIds] = useState(levels);

  useEffect(() => {
    const data = {
      ...item,
      class_levels: classLevelIds ? classLevelIds : [],
    };
    editFormat(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelIds]);

  return (
    <Box round="high">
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
          display="flex"
          style={{
            alignItems: 'center',
            borderBottom: `1px solid ${Theme.PrimaryFade}`,
          }}
        >
          <Text block bold size="14px">
            {item.trait_group.group_name}
          </Text>
        </Box>
        {item.traits_and_definitions.map((def, i) => (
          <Box key={i} pad="20px 0 0 0">
            <Text block size="12px">
              {def.trait.trait_name}
            </Text>
            <Box pad="10px 0 0" style={{ whiteSpace: 'pre-line' }}>
              {def.trait_definitions.map((x, y) => (
                <span
                  key={y}
                  style={{
                    maxWidth: '150px',
                    background: `${lighten(0.32, Theme.PrimaryBlue)}`,
                    border: `1px dashed ${Theme.PrimaryBlue}`,
                    color: `${Theme.PrimaryBlue}`,
                    borderRadius: '3px',
                    margin: '10px 5px 0 0',
                    textOverflow: 'ellipsis',
                    padding: '5px',
                    fontSize: '11px',
                    lineHeight: '30px',
                  }}
                >
                  {x.definition}
                </span>
              ))}
            </Box>
          </Box>
        ))}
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
          name={item.trait_group.group_name}
          style={{ width: '100%' }}
          value={classLevelIds}
          closeMenuOnSelect={false}
          options={classLevelList.earlyYearsSettings.filter(
            ({ early_years }) => early_years !== false,
          )}
          onChange={(x) => {
            const e = x === null ? [] : x;
            setClassLevelIds((prev) => {
              if (prev.length > e.length && prev.length > 0) {
                const newList = prev.filter(
                  ({ class_level_id: id1 }) => !e?.some(({ value }) => value && value === id1),
                );
                setClassLevelList((prevC) => ({
                  ...prevC,
                  earlyYearsSettings: [...prevC.earlyYearsSettings, newList[0]],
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

export default EarlyYearsItem;
