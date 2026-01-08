import {
  Box,
  Button,
  Grid,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  RadioButton,
  Text,
} from '@flexisaf/flexibull2';
import { Progress } from 'components/segmentedProgressbar';
import { Theme } from 'config/theme';
import { useState } from 'react';

const AssessmentTemplateData = [
  {
    assessment_format_name: 'Nursery Assessment',
    assessment: [
      {
        assessment_name: 'CA',
        percentage: 40,
        assessment_order: 1,
        assessment_type: 'CA',
        color: Theme.PrimaryBlue,
      },
      {
        assessment_name: 'Exam',
        percentage: 60,
        assessment_order: 2,
        assessment_type: 'EXAM',
        color: Theme.SecondaryColor,
      },
    ],
  },
  {
    assessment_format_name: 'Primary Assessment',
    assessment: [
      {
        assessment_name: 'CA 1',
        percentage: 20,
        assessment_order: 1,
        assessment_type: 'CA',
        color: Theme.PrimaryBlue,
      },
      {
        assessment_name: 'CA 2',
        percentage: 20,
        assessment_order: 2,
        assessment_type: 'CA',
        color: Theme.PrimaryOrange,
      },
      {
        assessment_name: 'Exam',
        percentage: 60,
        assessment_order: 3,
        assessment_type: 'EXAM',
        color: Theme.SecondaryColor,
      },
    ],
  },
];

const AssessmentTemplate = ({ open, close, submit }) => {
  const [selectedFormat, setSelectedFormat] = useState(AssessmentTemplateData[0]);
  const handleCheck = (e, value) => {
    return setSelectedFormat(value);
  };

  return (
    <Modal open={open} onClose={close} center={false}>
      <ModalBody width="45vw">
        <ModalClose onClick={() => close()}>&times;</ModalClose>
        <Box pad="30px">
          <Text size="16px" bold>
            Select A Template.
          </Text>
        </Box>
        <Box pad="10px 30px 20px 30px">
          <Grid default="1fr 1fr">
            {AssessmentTemplateData.map((data, index) => {
              return (
                <Box
                  round
                  pad="20px"
                  key={index}
                  style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Box margin="-10px 0 0 -10px">
                      <RadioButton
                        size="18px"
                        color={Theme.PrimaryColor}
                        name="templateType"
                        onClick={(e) => {
                          handleCheck(e, data);
                        }}
                        label={
                          <Text size="14px" style={{ fontWeight: '500' }}>
                            {' '}
                            {data.assessment_format_name}{' '}
                          </Text>
                        }
                      />
                    </Box>
                  </Box>
                  <Box pad="10px 0px">
                    <Progress noDetail height="6px" options={data.assessment} />
                  </Box>
                  <Box margin="0px 0 0 0">
                    {data.assessment.map((elem, index) => (
                      <Box key={index}>
                        <Grid
                          default="max-content auto max-content"
                          alignItems="center"
                          style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                        >
                          <Box
                            height="8px"
                            width="8px"
                            background={elem.color}
                            style={{ borderRadius: '100px' }}
                          />
                          <p>{elem.assessment_name}</p>
                          <p>
                            <b>{`${elem.percentage}%`}</b>
                          </p>
                        </Grid>
                      </Box>
                    ))}
                  </Box>
                </Box>
              );
            })}
          </Grid>
        </Box>
        <ModalFooter>
          <Box pad="20px 30px" align="right">
            <Button pale onClick={close} color="rgba(0,0,0,0)" fontColor={Theme.PrimaryGrey}>
              Cancel
            </Button>
            <Button
              color={Theme.PrimaryColor}
              onClick={() => {
                submit(selectedFormat);
                close();
              }}
            >
              Use Template
            </Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
};

export default AssessmentTemplate;
