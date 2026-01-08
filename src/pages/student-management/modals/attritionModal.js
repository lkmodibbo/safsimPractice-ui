import React from 'react';
import {
  Modal,
  ModalBody,
  Box,
  Button,
  Grid,
  ModalFooter,
  Datepicker,
  Select,
  Checkbox,
  Text,
  TextArea,
  ModalClose,
} from '@flexisaf/flexibull2';

const options = [
  {
    label: 'Suspension',
    value: 'suspension',
  },
  {
    label: 'Expulsion',
    value: 'expulsion',
  },
  {
    label: 'Transfered',
    value: 'transfered',
  },
  {
    label: 'Graduated',
    value: 'graduated',
  },
];

const AttritionModal = ({ open, close }) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="30vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="30px">
          <Box>
            <Text size="28px">Bulk Upload Student</Text>
          </Box>

          <Box margin="50px 0 30px 0" pad="10px 0">
            <Select label="Attrition Type" placeholder="Select attrition type" options={options} />
          </Box>
          <Box>
            <TextArea name="address" label="Address" width="100%" height="200px" />
          </Box>
          <Checkbox label="Freeze school activites" elevate="high" />
        </Box>
        <ModalFooter>
          <Box pad="15px 30px">
            <Box margin="0 0 30px">
              <Checkbox label="Time Bound" elevate="high" />
              <Box margin="30px 0 0 0">
                <Grid default="50% 49%">
                  <Datepicker label="Attritiion Start Date" />
                  <Datepicker label="Attritiion End Date" />
                </Grid>
              </Box>
            </Box>

            <Box pad="20px 0 0 0" align="right">
              <Button pale spaceRight color="rgba(0, 0, 0, 0)">
                Cancel
              </Button>
              <Button>Save Attrition</Button>
            </Box>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AttritionModal;
