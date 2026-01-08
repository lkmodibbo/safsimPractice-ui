import { Box, Button, RadioButton, SideSheet, Text } from '@flexisaf/flexibull2';
import { useState } from 'react';
import { SelectOptionType } from 'utils/types';

const ClassModal = ({ open, close, classList, setClass }) => {
  const [classToBeSelected, setClassToBeSelected] = useState<SelectOptionType>(null);

  const handleClose = () => {
    setClassToBeSelected(null);
    close();
  };

  const handleSelect = () => {
    setClass(classToBeSelected);
    close();
  };

  return (
    <SideSheet bottom open={open} onClose={close} height="27vh">
      <Box pad="20px">
        <Text block style={{ fontWeight: '700', marginBottom: '4px' }} size="16px">
          Select a Class
        </Text>
        <Text block style={{ fontWeight: '500' }} size="16px">
          This will update the statistics on the cards
        </Text>
        <Box style={{ height: '300px', overflow: 'scroll' }}>
          {classList?.map((item, index) => {
            return (
              <Box
                key={item?.label}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <Box>{item?.label}</Box>
                <RadioButton
                  onClick={() => setClassToBeSelected(item)}
                  checked={item?.label === classToBeSelected?.label}
                  thickness="1px"
                  size="20px"
                />
              </Box>
            );
          })}
        </Box>
        <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Button onClick={() => handleClose()}>Cancel</Button>
          </Box>
          <Box>
            <Button onClick={() => handleSelect()}>Apply</Button>
          </Box>
        </Box>
      </Box>
    </SideSheet>
  );
};

export default ClassModal;
