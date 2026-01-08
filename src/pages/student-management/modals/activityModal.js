import React from 'react';
import {
  Modal,
  ModalBody,
  Box,
  Button,
  Grid,
  ModalFooter,
  ModalClose,
  Input,
  Select,
  TextArea,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const options = [
  {
    label: 'icon1',
    value: 'icon1',
  },
  {
    label: 'icon2',
    value: 'icon1',
  },
  {
    label: 'icon3',
    value: 'icon3',
  },
];

const ActivityModal = ({ open, close }) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="40vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px">
          <Box pad="0 0 20px">
            <h1>Add Activity</h1>
          </Box>
          <Grid default="59% 39%">
            <Box pad="22px 0">
              <Input label="Activity Name" placeholder="Enter name of this activity" width="100%" />
            </Box>
            <Box pad="22px 0">
              <Select block label="Select Icon" options={options} />
            </Box>
          </Grid>
          <Box pad="22px 0">
            <TextArea
              name="Enter the description of this activity"
              label="Description of Activity"
              width="100%"
              height="200px"
            />
          </Box>
        </Box>

        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              fontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button>Save Activity</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default ActivityModal;
