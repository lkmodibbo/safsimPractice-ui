import {
  Box,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Notify,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { useEffect, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

type armNamesProp = {
  active_status: string;
  name: string;
};

type ArmTemplateDataProps = {
  category: string;
  armNames: armNamesProp[];
};

const ArmTemplateData: ArmTemplateDataProps[] = [
  {
    category: 'Alphabet',
    armNames: [
      {
        active_status: 'ACTIVE',
        name: 'A',
      },
      {
        active_status: 'ACTIVE',
        name: 'B',
      },
      {
        active_status: 'ACTIVE',
        name: 'C',
      },
      {
        active_status: 'ACTIVE',
        name: 'D',
      },
      {
        active_status: 'ACTIVE',
        name: 'E',
      },
    ],
  },
  {
    category: 'Gems and Metals',
    armNames: [
      {
        active_status: 'ACTIVE',
        name: 'Gold',
      },
      {
        active_status: 'ACTIVE',
        name: 'Silver',
      },
      {
        active_status: 'ACTIVE',
        name: 'Diamond',
      },
    ],
  },
  {
    category: 'Colours',
    armNames: [
      {
        active_status: 'ACTIVE',
        name: 'Red',
      },
      {
        active_status: 'ACTIVE',
        name: 'Orange',
      },
      {
        active_status: 'ACTIVE',
        name: 'Yellow',
      },
      {
        active_status: 'ACTIVE',
        name: 'Green',
      },
      {
        active_status: 'ACTIVE',
        name: 'Blue',
      },
      {
        active_status: 'ACTIVE',
        name: 'Violet',
      },
      {
        active_status: 'ACTIVE',
        name: 'Indigo',
      },
    ],
  },
];

const ArmCreationTemplate = ({
  open,
  close,
  loading,
  createArmRequestList,
  success,
  fetchArms,
  allArms,
}) => {
  const [selectedArms, setSelectedArms] = useState<armNamesProp[]>([]);

  useEffect(() => {
    if (success) {
      fetchArms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  const handleCheck = (e, value) => {
    e.stopPropagation();

    const index = selectedArms.findIndex((item) => item.name === value.name);
    if (index === -1) {
      if (allArms.find(({ arm_name }) => arm_name.toLowerCase() === value.name.toLowerCase())) {
        Notify(`An Arm already exists with the name ${value.name}`, { status: 'error' });
      } else {
        return setSelectedArms([...selectedArms, value]);
      }
    } else {
      setSelectedArms((prev) => {
        const current = prev.slice();
        current.splice(index, 1);
        return current;
      });
    }
  };

  const onClose = () => {
    close();
    setSelectedArms([]);
  };

  const isChecked = (id: string) => selectedArms.findIndex((l) => l.name === id) !== -1;
  const isDisabled = (val) => {
    return allArms?.findIndex(({ arm_name }) => arm_name.toLowerCase() === val.toLowerCase()) === -1
      ? false
      : true;
  };

  const width = useBreakpointValue({ base: '100%', md: '70vw', lg: '45vw' });

  return (
    <Modal open={open} onClose={() => onClose()} center={false}>
      <ModalBody width={width}>
        <ModalClose onClick={() => onClose()}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select Class Arms
          </Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          {ArmTemplateData &&
            ArmTemplateData.map((data, index) => {
              const level = data.armNames;
              return (
                <Box pad="10px 30px 20px" key={index}>
                  <Text size="14px" bold>
                    {' '}
                    {data.category}{' '}
                  </Text>
                  <Box display="flex" style={{ flexWrap: 'wrap' }}>
                    {level.map((item) => {
                      return (
                        <Checkbox
                          key={item.name}
                          label={item.name}
                          size="20px"
                          elevate="high"
                          color={Theme.PrimaryGreen}
                          checked={isChecked(item.name)}
                          onClick={(e) => {
                            handleCheck(e, item);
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
              progress={loading}
              onClick={() => createArmRequestList(selectedArms)}
            >
              Create Arms
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ArmCreationTemplate;
