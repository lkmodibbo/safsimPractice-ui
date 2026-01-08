import { Box, Button, Checkbox, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import useSchoolType from 'general-hooks/useSchoolType';
import { useState } from 'react';

import Pointer from 'assets/pointer.svg';

const armList = [
  {
    group_name: 'Alphabets',
    arms: ['A', 'B', 'C', 'D', 'E', 'F'],
  },
  {
    group_name: 'Gems',
    arms: ['Silver', 'Gold', 'Diamond', 'Ruby', 'Pearl'],
  },
  {
    group_name: 'Color',
    arms: ['Blue', 'Orange', 'Red', 'Purple', 'Indigo', 'Yellow', 'Green'],
  },
];

const madrasaArmList = [
  {
    group_name: 'Alphabets',
    arms: ['A', 'B', 'C', 'D', 'E'],
  },
  {
    group_name: 'Gender',
    arms: ['Boys', 'Girls'],
  },
];

export const Step2 = ({ onNext, goBack, data }) => {
  const { isMadrasa } = useSchoolType();
  const [formData, setFormData] = useState(() => (data?.arms ? data?.arms : {}));
  const [showArms, setShowArms] = useState(() => (data?.arms ? 'YES' : ''));

  const list = isMadrasa ? madrasaArmList : armList;

  const updateGroup = (groupName) => {
    const newForm = { ...formData };
    if (newForm[groupName]) {
      delete newForm[groupName];
      setFormData({ ...newForm });
    } else {
      const newList = list?.find((item) => item?.group_name === groupName)?.arms ?? [];
      const newFormData = {};
      newFormData[groupName] = [...newList];
      setFormData({ ...newFormData });
    }
  };

  const updateArms = ({ e, groupName, armName }) => {
    e?.stopPropagation();
    const newForm = { ...formData };
    if (newForm[groupName]) {
      const existIndex = newForm[groupName].findIndex((item) => item === armName);
      if (existIndex > -1) {
        newForm[groupName].splice(existIndex, 1);
      } else {
        newForm[groupName].push(armName);
      }
      setFormData({ ...newForm });
    }
  };

  const onSubmit = () => {
    onNext({ arms: formData });
  };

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
          alignsItems: 'center',
        }}
      >
        <i className="saf-magic-star" style={{ color: 'gold', fontSize: '16px' }} />
        <Box>
          <Text size="14px" bold>
            What is Class Arm?
          </Text>
          <br />
          <Text size="11px">
            Within a class level, schools often divide students into smaller groups called "arms"
            For example, a Grade 5 class might be divided into Class 5A, Class 5B, and Class 5C.
          </Text>
        </Box>
      </Box>
      <Text>Do you have class arms in your school?</Text>
      <Box
        pad="0 0 20px 0"
        style={{
          display: 'flex',
          gap: '5px',
          borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}`,
        }}
      >
        <span onClick={() => setShowArms('YES')} style={{ cursor: 'pointer' }}>
          <Checkbox size="15px" label={'YES'} checked={showArms === 'YES'} />
        </span>
        <span
          onClick={() => {
            setShowArms('NO');
            setFormData({});
          }}
          style={{ cursor: 'pointer' }}
        >
          <Checkbox size="15px" label={'NO'} checked={showArms === 'NO'} />
        </span>
      </Box>

      {showArms === 'YES' && (
        <>
          <Box pad="10px 0">
            <Text>Select arm setup that is applicable to your school.</Text>
          </Box>
          {list?.map((item) => {
            const isActive = formData[item?.group_name] ? true : false;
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
                  <span onClick={() => updateGroup(item?.group_name)} style={{ cursor: 'pointer' }}>
                    <Checkbox size="15px" label={item?.group_name} checked={isActive} />
                  </span>
                </Box>
                <Box
                  style={{
                    display: 'flex',
                    gap: isActive ? '5px' : '25px',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  <Box pad="0 0 0 13px">
                    <img src={Pointer} />
                  </Box>
                  {item?.arms?.map((arm) => {
                    return (
                      <span
                        key={arm}
                        style={{ cursor: isActive ? 'pointer' : 'unset' }}
                        onClick={
                          isActive
                            ? (e) => updateArms({ e, groupName: item?.group_name, armName: arm })
                            : () => {}
                        }
                      >
                        {isActive ? (
                          <Checkbox
                            label={arm}
                            size="15px"
                            checked={formData[item?.group_name]?.includes(arm)}
                          />
                        ) : (
                          <span>{arm}</span>
                        )}
                      </span>
                    );
                  })}
                </Box>
              </Box>
            );
          })}
        </>
      )}
      <Box pad="10px 0" style={{ display: 'flex' }}>
        <Button pale onClick={goBack}>
          Previous
        </Button>
        <Button disable={!showArms} style={{ marginLeft: 'auto' }} onClick={onSubmit}>
          Next
        </Button>
      </Box>
    </Box>
  );
};
