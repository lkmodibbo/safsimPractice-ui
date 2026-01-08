import { Box, Select, Table, Text } from '@flexisaf/flexibull2';
import { ColorBall } from 'components/ColorBall';
import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';
import { IClassLevelList, ISkillRatingsSetting } from '../interfaces';

interface IProps {
  item: ISkillRatingsSetting & { order?: number };
  editFormat: (item: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
}

const SkillRatingItem = ({ item, classLevelList, editFormat, setClassLevelList }: IProps) => {
  const levels = item?.class_levels?.map((item) => ({
    ...item,
    label: item?.short_name,
    value: item?.class_level_id,
  }));
  const [classLevelIds, setClassLevelIds] = useState(levels);

  useEffect(() => {
    const data = {
      ...item,
      class_levels: classLevelIds ? classLevelIds : [],
    };
    editFormat(data);
    const newList = classLevelList.skillRatingsSettings.filter(
      ({ class_level_id: id1 }) => !classLevelIds?.some(({ value }) => value && value === id1),
    );
    setClassLevelList((prev) => ({
      ...prev,
      skillRatingsSettings: newList,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelIds]);

  return (
    <>
      <Box>
        <Box
          key="1"
          background="#fff"
          width="100%"
          style={{
            height: 'fit-content',
            border: '1px solid #D8D8E3',
            boxShadow: '0 3px 20px rgba(122, 133, 153, .16)',
            borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
          }}
        >
          <Box
            background="#F7F9FC"
            pad="11px 20px"
            display="flex"
            style={{
              alignItems: 'center',
              borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
            }}
          >
            <Box width="90%">
              <Text bold size="14px">
                {item.rating_name}
              </Text>
            </Box>
          </Box>
          <Table
            striped
            style={{ border: 'none', margin: 0, borderRadius: '0 0 5px 5px' }}
            cellPad="12px 15px"
          >
            <table>
              <thead>
                <tr>
                  <th>
                    <Text color={Theme.PrimaryGrey}>S/N</Text>
                  </th>
                  <th>
                    <Text color={Theme.PrimaryGrey}>Grade</Text>
                  </th>
                  <th>
                    <Text color={Theme.PrimaryGrey}>Remark</Text>
                  </th>
                  <th>
                    <Text color={Theme.PrimaryGrey}>Color</Text>
                  </th>
                </tr>
              </thead>
              <tbody>
                {item.skill_rating_definitions
                  .sort((a, b) => a.rating_order - b.rating_order)
                  .map((x, i) => (
                    <tr key={x.id}>
                      <td>{i + 1}</td>
                      <td>{x.rating}</td>
                      <td>{x.remark}</td>
                      <td>
                        <ColorBall color={x.color} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </Table>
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
            options={classLevelList.skillRatingsSettings}
            onChange={(x) => {
              const e = x === null ? [] : x;
              setClassLevelIds((prev) => {
                if (prev?.length > e?.length && prev?.length > 0) {
                  const newList = prev.filter(
                    ({ class_level_id: id1 }) => !e?.some(({ value }) => value && value === id1),
                  );
                  setClassLevelList((prevC) => ({
                    ...prevC,
                    skillRatingsSettings: [...prevC.skillRatingsSettings, newList[0]],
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

export default SkillRatingItem;
