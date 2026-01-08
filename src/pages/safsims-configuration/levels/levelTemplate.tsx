import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ChangeEvent, useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type LevelDetailType = {
  early_years: boolean;
  name: string;
  short_name: string;
};
const LevelData = [
  {
    category: 'Nursery Level',
    levelDetail: [
      {
        early_years: true,
        name: 'Playgroup',
        short_name: 'PG',
      },
      {
        early_years: true,
        name: 'Kindergarten',
        short_name: 'Kg',
      },
      {
        early_years: true,
        name: 'Reception',
        short_name: 'Reception',
      },
      {
        early_years: true,
        name: 'Nursery One',
        short_name: 'Nur 1',
      },
      {
        early_years: true,
        name: 'Nursery Two',
        short_name: 'Nur 2',
      },
    ],
  },
  {
    category: 'Grade Levels',
    levelDetail: [
      {
        early_years: false,
        name: 'Grade One',
        short_name: 'Grade I',
      },
      {
        early_years: false,
        name: 'Grade Two',
        short_name: 'Grade II',
      },
      {
        early_years: false,
        name: 'Grade Three',
        short_name: 'Grade III',
      },
      {
        early_years: false,
        name: 'Grade Four',
        short_name: 'Grade IV',
      },
      {
        early_years: false,
        name: 'Grade Five',
        short_name: 'Grade V',
      },
    ],
  },
  {
    category: 'Primary Levels',
    levelDetail: [
      {
        early_years: false,
        name: 'Primary One',
        short_name: 'Pry 1',
      },
      {
        early_years: false,
        name: 'Primary Two',
        short_name: 'Pry 2',
      },
      {
        early_years: false,
        name: 'Primary Three',
        short_name: 'Pry 3',
      },
      {
        early_years: false,
        name: 'Primary Four',
        short_name: 'Pry 4',
      },
      {
        early_years: false,
        name: 'Primary Five',
        short_name: 'Pry 5',
      },
      {
        early_years: false,
        name: 'Primary Six',
        short_name: 'Pry 6',
      },
    ],
  },
  {
    category: 'Junior Secondary Levels',
    levelDetail: [
      {
        early_years: false,
        name: 'Junior Secondary School One',
        short_name: 'JSS 1',
      },
      {
        early_years: false,
        name: 'Junior Secondary School Two',
        short_name: 'JSS 2',
      },
      {
        early_years: false,
        name: 'Junior Secondary School Three',
        short_name: 'JSS 3',
      },
    ],
  },
  {
    category: 'Senior Secondary Levels',
    levelDetail: [
      {
        early_years: false,
        name: 'Senior Secondary School One',
        short_name: 'SS 1',
      },
      {
        early_years: false,
        name: 'Senior Secondary School Two',
        short_name: 'SS 2',
      },
      {
        early_years: false,
        name: 'Senior Secondary School Three',
        short_name: 'SS 3',
      },
    ],
  },
];

const ClassLevelTemplate = ({
  open,
  close,
  buttonLoading,
  classLevelRequestList,
  success,
  fetchClassLevel,
  existingClassLevels,
}) => {
  const [selectedLevels, setSelectedLevels] = useState<(LevelDetailType & { category?: string })[]>(
    [],
  );

  const handleCheck = (
    e: ChangeEvent<HTMLInputElement>,
    value: LevelDetailType & { category?: string },
  ) => {
    e.stopPropagation();
    const index = selectedLevels.findIndex((item) => item.short_name === value.short_name);
    if (index === -1) {
      return setSelectedLevels([...selectedLevels, value]);
    } else {
      setSelectedLevels((prev) => {
        const current = prev.slice();
        current.splice(index, 1);
        return current;
      });
    }
  };

  const toggleCategory = (category: string) => {
    if (isCategoryChecked(category)) {
      setSelectedLevels((prev) => {
        const current = prev.slice().filter((v) => v.category !== category);
        return current;
      });
    } else {
      setSelectedLevels((prev) => {
        const current = prev.slice().filter((v) => v.category !== category);
        const data = LevelData.find((l) => l.category === category);
        for (let i = 0; i < data!.levelDetail.length; i++) {
          const currentDetail = data!.levelDetail[i];
          if (
            existingClassLevels?.find(
              ({ name }) => name.toLowerCase() === currentDetail?.name?.toLowerCase(),
            )
          ) {
            continue;
          }
          current.push({
            ...data!.levelDetail[i],
            category,
          });
        }
        return current;
      });
    }
  };

  const isChecked = (id: string) => selectedLevels.findIndex((l) => l.short_name === id) !== -1;
  const isDisabled = (val) => {
    return existingClassLevels?.findIndex(
      ({ name }) => name.toLowerCase() === val.toLowerCase(),
    ) === -1
      ? false
      : true;
  };

  const isCategoryChecked = (category: string) => {
    const lengthOfCategory = LevelData.find((l) => l.category === category)?.levelDetail.length;
    const selected = selectedLevels.filter((v) => v.category === category);
    return lengthOfCategory === selected?.length ? true : false;
  };

  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '55vw' });

  useEffect(() => {
    if (success) {
      fetchClassLevel();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  const highestPromortionOrder = existingClassLevels?.sort(
    (a, b) => b.class_order - a.class_order,
  )[0]?.class_order;

  const handleSubmit = () => {
    const data = selectedLevels.map((item, index) => {
      const { category, ...restItem } = item;
      return {
        ...restItem,
        active_status: 'ACTIVE',
        class_order: (highestPromortionOrder || 0) + index + 1,
      };
    });
    classLevelRequestList(data);
  };

  const onClose = () => {
    close();
    setSelectedLevels([]);
  };

  return (
    <Modal open={open} onClose={() => onClose()} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={() => onClose()}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select Class Levels
          </Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          {LevelData &&
            LevelData.map((data, index) => {
              const { levelDetail: level, category } = data;
              return (
                <Box pad="10px 0px 20px" key={index}>
                  <Box
                    display="flex"
                    style={{ alignItems: 'center', cursor: 'pointer' }}
                    onClick={() => {
                      toggleCategory(category);
                    }}
                  >
                    <Checkbox
                      size="20px"
                      elevate="high"
                      color={Theme.PrimaryGreen}
                      checked={isCategoryChecked(category)}
                    />
                    <Text size="14px" bold>
                      {' '}
                      {data.category}{' '}
                    </Text>
                  </Box>
                  <Box display="flex" style={{ flexWrap: 'wrap' }}>
                    {level.map((item) => {
                      return (
                        <Checkbox
                          key={item.short_name}
                          label={item.name}
                          size="20px"
                          elevate="high"
                          color={Theme.PrimaryGreen}
                          checked={isChecked(item.short_name)}
                          onClick={(e: ChangeEvent<HTMLInputElement>) => {
                            handleCheck(e, { ...item, category });
                          }}
                          disabled={isDisabled(item.name)}
                        />
                      );
                    })}
                  </Box>
                </Box>
              );
            })}
        </Box>
        <ModalFooter>
          <Box pad="20px 30px" align="right">
            <Button
              pale
              onClick={() => onClose()}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryColor}
              progress={buttonLoading}
              onClick={() => handleSubmit()}
            >
              Create Levels
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ClassLevelTemplate;
