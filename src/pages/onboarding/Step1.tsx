import { Box, Button, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useSchoolType from 'general-hooks/useSchoolType';
import { useState } from 'react';

import Pointer from 'assets/pointer.svg';

const levelList = [
  {
    group_name: 'Nursery',
    order: 1,
    levels: [
      {
        name: 'Nursery 1',
        order: 1,
        short_name: 'Nur 1',
        early_years: true,
      },
      {
        name: 'Nursery 2',
        order: 2,
        short_name: 'Nur 2',
        early_years: true,
      },
    ],
  },
  {
    group_name: 'Primary',
    order: 2,
    levels: [
      {
        name: 'Primary 1',
        order: 1,
        short_name: 'Pry 1',
        early_years: false,
      },
      {
        name: 'Primary 2',
        order: 2,
        short_name: 'Pry 2',
        early_years: false,
      },
      {
        name: 'Primary 3',
        order: 3,
        short_name: 'Pry 3',
        early_years: false,
      },
      {
        name: 'Primary 4',
        order: 4,
        short_name: 'Pry 4',
        early_years: false,
      },
      {
        name: 'Primary 5',
        order: 5,
        short_name: 'Pry 5',
        early_years: false,
      },
      {
        name: 'Primary 6',
        order: 6,
        short_name: 'Pry 6',
        early_years: false,
      },
    ],
  },
  {
    group_name: 'Grade',
    order: 3,
    levels: [
      {
        name: 'Grade 1',
        order: 1,
        short_name: 'Grade 1',
        early_years: false,
      },
      {
        name: 'Grade 2',
        order: 2,
        short_name: 'Grade 2',
        early_years: false,
      },
      {
        name: 'Grade 3',
        order: 3,
        short_name: 'Grade 3',
        early_years: false,
      },
      {
        name: 'Grade 4',
        order: 4,
        short_name: 'Grade 4',
        early_years: false,
      },
      {
        name: 'Grade 5',
        order: 5,
        short_name: 'Grade 5',
        early_years: false,
      },
      {
        name: 'Grade 6',
        order: 6,
        short_name: 'Grade 6',
        early_years: false,
      },
    ],
  },
  {
    group_name: 'Junior Secondary',
    order: 4,
    levels: [
      {
        name: 'Junior Secondary 1',
        order: 1,
        short_name: 'JS 1',
        early_years: false,
      },
      {
        name: 'Junior Secondary 2',
        order: 2,
        short_name: 'JS 2',
        early_years: false,
      },
      {
        name: 'Junior Secondary 3',
        order: 3,
        short_name: 'JS 3',
        early_years: false,
      },
    ],
  },
  {
    group_name: 'Senior Secondary',
    order: 5,
    levels: [
      {
        name: 'Senior Secondary 1',
        order: 1,
        short_name: 'SS 1',
        early_years: false,
      },
      {
        name: 'Senior Secondary 2',
        order: 2,
        short_name: 'SS 2',
        early_years: false,
      },
      {
        name: 'Senior Secondary 3',
        order: 3,
        short_name: 'SS 3',
        early_years: false,
      },
    ],
  },
];

const madrasaLevelList = [
  {
    group_name: 'Class',
    order: 1,
    levels: [
      {
        name: 'Class 1',
        order: 1,
        short_name: 'Class 1',
        early_years: false,
      },
      {
        name: 'Class 2',
        order: 2,
        short_name: 'Class 2',
        early_years: false,
      },
      {
        name: 'Class 3',
        order: 3,
        short_name: 'Class 3',
        early_years: false,
      },
      {
        name: 'Class 4',
        order: 4,
        short_name: 'Class 2',
        early_years: false,
      },
      {
        name: 'Class 5',
        order: 5,
        short_name: 'Class 5',
        early_years: false,
      },
    ],
  },
  {
    group_name: 'Hifz Class',
    order: 2,
    levels: [
      {
        name: 'Hifz Class 1',
        order: 1,
        short_name: 'Hifz 1',
        early_years: false,
      },
      {
        name: 'Hifz Class 2',
        order: 2,
        short_name: 'Hifz 2',
        early_years: false,
      },
      {
        name: 'Hifz Class 3',
        order: 3,
        short_name: 'Hifz 3',
        early_years: false,
      },
    ],
  },
  {
    group_name: 'Adult Class',
    order: 3,
    levels: [
      {
        name: 'Adult Class 1',
        order: 1,
        short_name: 'Adult 1',
        early_years: false,
      },
      {
        name: 'Adult Class 2',
        order: 2,
        short_name: 'Adult 2',
        early_years: false,
      },
      {
        name: 'Adult Class 3',
        order: 3,
        short_name: 'Adult 3',
        early_years: false,
      },
    ],
  },
];

export const Step1 = ({ onNext, data }) => {
  const { isMadrasa } = useSchoolType();
  const [formData, setFormData] = useState(() => (data?.classLevel ? data?.classLevel : {}));

  const updateGroup = (group) => {
    const newForm = { ...formData };
    const groupName = group?.group_name;

    if (newForm[groupName]) {
      delete newForm[groupName];
    } else {
      newForm[groupName] = { ...group, levels: [...group?.levels] };
    }

    setFormData({ ...newForm });
  };

  const updatelevels = ({ e, groupName, level }) => {
    e?.stopPropagation();

    const newForm = { ...formData };
    if (newForm[groupName]) {
      const existIndex = newForm[groupName]?.levels?.findIndex(
        (item) => item?.name === level?.name,
      );
      if (existIndex > -1) {
        newForm[groupName].levels.splice(existIndex, 1);
      } else {
        newForm[groupName].levels.push(level);
      }
      setFormData({ ...newForm });
    }
  };

  const onSubmit = () => {
    onNext({ classLevel: formData });
  };

  const list = isMadrasa ? madrasaLevelList : levelList;

  return (
    <Box>
      <Box
        margin="10px 0"
        pad="15px"
        style={{
          display: 'flex',
          gap: '10px',
          borderRadius: Theme.PrimaryRadius,
          background: '#f0f0f0',
          alignItems: 'center',
        }}
      >
        <i className="saf-magic-star" style={{ color: 'gold', fontSize: '16px' }} />
        <Box>
          <Text size="14px" bold>
            What is Class Level?
          </Text>
          <br />
          <Text size="11px">
            This refers to the academic year or different grade levels your students can be in. E.g.
            {isMadrasa ? `Class 3, Hifz Class 2` : `Grade 5, Year 7`}.
          </Text>
        </Box>
      </Box>
      {list?.map((item) => {
        const isActive = formData[item?.group_name]?.group_name ? true : false;
        return (
          <Box
            key={item?.group_name}
            pad="10px"
            style={{
              borderRadius: Theme.PrimaryRadius,
              border: `0.5px solid ${isActive ? `#99afe3` : '#fafafa'}`,
              background: '#fafafa',
              margin: '10px 0',
              boxShadow: isActive ? '0px 0px 5px 2px #99afe3' : 'unset',
            }}
          >
            <Box style={{ display: 'flex' }}>
              <span onClick={() => updateGroup(item)} style={{ cursor: 'pointer' }}>
                <Checkbox size="15px" label={item?.group_name} checked={isActive} />
              </span>
            </Box>
            {isActive && (
              <Box style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignsItems: 'center' }}>
                <Box pad="0 0 0 13px">
                  <img src={Pointer} />
                </Box>
                {item?.levels?.map((level) => {
                  return (
                    <span
                      key={level?.short_name}
                      style={{ cursor: 'pointer' }}
                      onClick={
                        isActive
                          ? (e) => updatelevels({ e, groupName: item?.group_name, level: level })
                          : () => {}
                      }
                    >
                      <Checkbox
                        key={level?.name}
                        label={level?.name}
                        size="15px"
                        checked={
                          formData[item?.group_name]?.levels.findIndex(
                            (item) => item?.name === level?.name,
                          ) > -1
                        }
                      />
                    </span>
                  );
                })}
              </Box>
            )}
          </Box>
        );
      })}
      <Box align="center" pad="10px 0">
        <Button disabled={Object.keys(formData)?.length < 1} onClick={onSubmit}>
          Next
        </Button>
      </Box>
    </Box>
  );
};
