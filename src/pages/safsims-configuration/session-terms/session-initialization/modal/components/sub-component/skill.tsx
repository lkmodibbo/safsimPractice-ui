import { Box, Select, Table, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import React, { Fragment, useEffect, useState } from 'react';
import { IClassLevelList, ISkillGroupSetting } from '../interfaces';

interface IProps {
  item: ISkillGroupSetting & { order?: number };
  editFormat: (item: any) => void;
  classLevelList: IClassLevelList;
  setClassLevelList: React.Dispatch<React.SetStateAction<IClassLevelList>>;
}

const SkillItem = ({ item, classLevelList, editFormat, setClassLevelList }: IProps) => {
  const levels = item?.class_levels?.map((item) => ({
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
    <>
      <Box>
        <Box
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
              <Fragment>
                <Text bold size="14px">
                  {' '}
                  {item.group_name}{' '}
                </Text>
              </Fragment>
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
                    <Text color={Theme.PrimaryGrey}>Skill</Text>
                  </th>
                </tr>
              </thead>
              <tbody>
                {item?.skills?.map((x, i) => (
                  <tr>
                    <td>{i + 1}</td>
                    <td>{x.skill_name}</td>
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
            options={classLevelList.skillGroupSettings}
            onChange={(x) => {
              const e = x === null ? [] : x;
              setClassLevelIds(e);
            }}
          />
        </Box>
      </Box>
    </>
  );
};

export default SkillItem;
