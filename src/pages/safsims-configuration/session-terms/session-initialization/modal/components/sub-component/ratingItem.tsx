import { Box, Select, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';
import { IClassLevelList, IRatingsSetting } from '../interfaces';

interface IProps {
  item: IRatingsSetting & { order?: number };
  editFormat: (item: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
}

const RatingItem = ({ item, classLevelList, editFormat, setClassLevelList }: IProps) => {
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
    const newList = classLevelList.ratingsSettings.filter(
      ({ class_level_id: id1 }) => !classLevelIds?.some(({ value }) => value && value === id1),
    );
    setClassLevelList((prev) => ({
      ...prev,
      ratingsSettings: newList,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelIds]);

  return (
    <Box
      background="#fff"
      style={{
        border: `1px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: Theme.SecondaryRadius,
      }}
    >
      <Box pad="20px 20px" display="flex">
        <Box width="60%">
          <Text block bold size="14px">
            {item.trait_rating.rating_name}
          </Text>
          <Text block size="11px" color={Theme.PrimaryGrey} style={{ padding: '10px 0' }}>
            Text Rating
          </Text>
        </Box>
        <Box width="40%" align="right">
          <Tag color={Theme.PrimaryOrange} style={{ border: 'none', borderRadius: '5px' }}>
            <Text>Default</Text>
          </Tag>
        </Box>
      </Box>
      <Box pad="20px 20px" margin="10px 0">
        <Box display="flex">
          <Text style={{ width: '4rem' }} size="11px">
            Rating
          </Text>
          <Text size="11px">Remark</Text>
        </Box>
        {item.trait_rating_definitions.map((x, y) => (
          <Box
            pad="10px 10px"
            margin="10px 0"
            style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
            key={y}
            display="flex"
          >
            <Text color={Theme.PrimaryBlue} style={{ width: '4rem' }} size="11px">
              {x.rating}
            </Text>
            <Text size="11px">{x.comment}</Text>
          </Box>
        ))}
      </Box>
      <Box pad="20px" background="#F7F9FC" style={{ borderRadius: '0 0 10px 10px' }}>
        <Select
          label={<Text style={{ textTransform: 'capitalize' }}>Assign Levels</Text>}
          placeholder="Select levels to assign to format"
          isMulti
          spaceTop
          style={{ width: '100%' }}
          value={classLevelIds}
          closeMenuOnSelect={false}
          options={classLevelList.ratingsSettings.filter(({ early_years }) => early_years != false)}
          onChange={(x) => {
            const e = x === null ? [] : x;
            setClassLevelIds((prev) => {
              if (prev.length > e.length && prev.length > 0) {
                const newList = prev.filter(
                  ({ class_level_id: id1 }) => !e?.some(({ value }) => value && value === id1),
                );
                setClassLevelList((prevC) => ({
                  ...prevC,
                  ratingsSettings: [...prevC.ratingsSettings, newList[0]],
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

export default RatingItem;
