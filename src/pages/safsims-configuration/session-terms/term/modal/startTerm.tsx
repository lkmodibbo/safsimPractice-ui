import {
  Box,
  Button,
  Datepicker,
  Grid,
  Loader,
  Modal,
  ModalBody,
  ModalClose,
  ModalFooter,
  Select,
  Spacer,
  Text,
} from '@flexisaf/flexibull2';
import Confetti from 'assets/confetti.svg';
import { Tooltip } from 'components/Tooltip';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { Fragment, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const options = [
  {
    label: '2022/2023',
    value: '2022/2023',
  },
  {
    label: '2021/2022',
    value: '2021/2022',
  },
  {
    label: '2020/2021',
    value: '2020/2021',
  },
];

const StartNewTerm = ({ open, onClose }) => {
  const [process, setProcess] = useState<boolean>(false);
  const [dateData, setDateData] = useState('');
  const [successful, setSuccessful] = useState<boolean>(false);

  const width = useBreakpointValue({ base: '90%', md: '70vw' });

  return (
    <Modal open={open} onClose={onClose}>
      <ModalBody width={width}>
        <ModalClose onClick={onClose}>&times;</ModalClose>
        <Box margin="40px 40px 0 40px">
          <Text size="25px"> Start New Term </Text>
        </Box>
        {!successful ? (
          <Fragment>
            <Box pad="0 40px 40px 40px">
              <Box pad="40px 0 40px">
                <Box
                  pad="10px"
                  background={lighten(0.48, Theme.PrimaryColor)}
                  style={{
                    borderRadius: '5px',
                  }}
                >
                  <Text color={Theme.PrimaryColor} size=".9em">
                    <b>NB:</b> This will deactivate the current term across the system setting and
                    also Initiate the generation of new data to support
                  </Text>
                </Box>

                <Spacer space="50px" />

                <Select
                  placeholder="Select Session"
                  label="Select Session"
                  options={options}
                  width={400}
                />
                <Box pad="10px 0">
                  <Text style={{ marginRight: '15px' }}>
                    {' '}
                    <i className="saf-fi-rr-check" style={{ color: Theme.PrimaryGreen }} /> First
                    Term{' '}
                  </Text>
                  <Text style={{ marginRight: '15px' }}>
                    {' '}
                    <i className="saf-fi-rr-check" style={{ color: Theme.PrimaryGreen }} /> First
                    Semester{' '}
                  </Text>
                  <Text style={{ marginRight: '15px' }}>
                    {' '}
                    <i className="saf-fi-rr-check" style={{ color: Theme.PrimaryGreen }} />{' '}
                    Extension{' '}
                  </Text>
                  <Tooltip
                    tooltipContent="This is a list of terms linked to the selected term"
                    position="right"
                  >
                    <i className="saf-fi-rr-exclamation" style={{ fontSize: '16px' }} />
                  </Tooltip>
                </Box>
                <Box block pad="50px 0 20px" style={{ zIndex: '100' }}>
                  <Datepicker
                    label="Term Start Date"
                    onChange={(val) => setDateData(val)}
                    value={dateData}
                    spaceRight="20px"
                    style={{ width: '400px' }}
                  />
                  <Datepicker
                    label="Term End Date"
                    onChange={(val) => setDateData(val)}
                    value={dateData}
                    style={{ width: '400px' }}
                  />
                </Box>

                <Spacer space="30px" />

                <Button
                  color={Theme.PrimaryGreen}
                  height="50"
                  font="12px"
                  disabled={process}
                  onClick={() => setProcess(!process)}
                >
                  INITIALIZE TERM
                </Button>
              </Box>
            </Box>
            {process ? (
              <ModalFooter>
                <Box pad="40px">
                  <Box display="flex" style={{ alignItems: 'center' }}>
                    <Loader
                      colors={['#fcb711', '#f37021', '#cc004c', '#6460aa', '#0089d0', '#0db14b']}
                    />
                    <Box width="300px" margin="0 0 0 20px">
                      {/* <Text block bold size="16px"> Items setting up </Text> */}
                      <Box>
                        <Box display="inline-block" margin="5px 15px">
                          <Text>
                            {' '}
                            <i
                              className="saf-fi-rr-check"
                              style={{ color: Theme.PrimaryGreen }}
                            />{' '}
                            Inherit Terms{' '}
                          </Text>
                        </Box>
                        <Box display="inline-block" margin="5px 15px">
                          <Text>
                            {' '}
                            <i
                              className="saf-fi-rr-check"
                              style={{ color: Theme.PrimaryGreen }}
                            />{' '}
                            Inherit Levels{' '}
                          </Text>
                        </Box>
                        <Box display="inline-block" margin="5px 15px">
                          <Text>
                            {' '}
                            <i
                              className="saf-fi-rr-check"
                              style={{ color: Theme.PrimaryGreen }}
                            />{' '}
                            Inherit Assessments{' '}
                          </Text>
                        </Box>
                        <Box display="inline-block" margin="5px 15px">
                          <Text>
                            {' '}
                            <i
                              className="saf-fi-rr-check"
                              style={{ color: Theme.PrimaryGreen }}
                            />{' '}
                            Inherit Grades{' '}
                          </Text>
                        </Box>
                        <Box display="inline-block" margin="5px 15px">
                          <Text>
                            {' '}
                            <i
                              className="saf-fi-rr-check"
                              style={{ color: Theme.PrimaryGreen }}
                            />{' '}
                            Inherit Promotion Criteria{' '}
                          </Text>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </ModalFooter>
            ) : null}
          </Fragment>
        ) : (
          <Box width="500px" margin="auto" pad="50px 0">
            <Grid default="minmax(auto, 400px) max-content">
              <Box>
                <img src={Confetti} alt="confetti image" />
              </Box>
              <Box>
                <Text bold block size="20px">
                  Session Initialisation was successful
                </Text>
                <Box margin="10px 0">
                  <small>Your new session is</small>
                  <Text block bold>
                    {' '}
                    2021/2022{' '}
                  </Text>
                </Box>
                <Box margin="10px 0" display="inline-block">
                  <small>starting date</small>
                  <Text block bold>
                    {' '}
                    3rd, Feb 2021{' '}
                  </Text>
                </Box>
                <Box margin="10px 0 10px 20px" display="inline-block">
                  <small>Ending date</small>
                  <Text block bold>
                    {' '}
                    4, Jun 2022{' '}
                  </Text>
                </Box>
              </Box>
            </Grid>
            <Box align="center" margin="30px 0 0 0">
              <Button
                color={Theme.PrimaryGreen}
                height="50"
                font="12px"
                onClick={() => setProcess(!process)}
              >
                CONTINUE
              </Button>
            </Box>
            <Spacer space="30px" />
            <Box
              align="center"
              pad="10px"
              background="transparent"
              style={{
                borderRadius: '5px',
                border: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Text size=".9em">
                If this was done in error
                <Button
                  color="rgba(0,0,0,0)"
                  height="10px"
                  width="auto"
                  fontColor={Theme.PrimaryRed}
                >
                  {' '}
                  revert to previous{' '}
                </Button>
              </Text>
            </Box>
          </Box>
        )}
      </ModalBody>
    </Modal>
  );
};

export default StartNewTerm;
