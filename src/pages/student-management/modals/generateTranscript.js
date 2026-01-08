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
  Checkbox,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';

const options = [
  {
    label: 'SS1 - 2nd term',
    value: 'SS1 - 2nd term',
  },
  {
    label: 'SS1 - 1st term',
    value: 'SS1 - 1st term',
  },
  {
    label: 'SS1 - 3rd term',
    value: 'SS1 - 3rd term',
  },
];

const GenerateTranscriptModal = ({ open, close }) => {
  return (
    <Modal onClose={close} open={open}>
      <ModalBody width="40vw">
        <ModalClose onClick={close}>&times;</ModalClose>
        <Box pad="20px 30px">
          <Box pad="0 0 20px">
            <Text size="28px">Generate Transcript</Text>
          </Box>
          <Box pad="0 0 20px">
            <Text block bold size="14px" style={{ margin: '10px 0' }}>
              Term Range
            </Text>
            <Text block size="11px" style={{ margin: '0 0 10px 0' }}>
              {' '}
              Select the term range which you want to generate a transcrip for{' '}
            </Text>
            <Spacer />
            <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
          </Box>
          <Grid default="49% 49%">
            <Box pad="22px 0">
              <Select placeholder="Select" block label="From" options={options} />
            </Box>
            <Box pad="22px 0">
              <Select block placeholder="Select" label="To" options={options} />
            </Box>
          </Grid>
          <Box pad="20px 0">
            <h3>File Format</h3>
            <Checkbox label="Excel" elevate="high" />
            <Checkbox label="PDF" elevate="high" />
          </Box>
          <Box pad="20px 0" color="rgba(0,0,0,.15)">
            <Input
              label="Send to Email"
              placeholder="Enter email address here"
              width="100%"
              name="email"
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
            <Button>Generate Transcript</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default GenerateTranscriptModal;
