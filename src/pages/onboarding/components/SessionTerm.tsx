import { Box, Button, Grid, Select, Spacer, Text } from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ClassArmModal from '../modals/ClassArmModal';
import { Props } from './interfaces';

const OnboardingClassSession = ({ handleNextClick, handlePrevClick }: Props) => {
  const width = useBreakpointValue({ base: '97%', md: '45%' });
  const [modal, setModal] = useState<boolean>(false);
  return (
    <Box>
      <Box pad="20px 0">
        <Text block bold size="17px">
          Onboarding
        </Text>
        <Spacer />
        <Text block size="13px">
          Helping you setup what you need to get started
        </Text>
      </Box>
      <Box pad="25px 150px" style={{ backgroundColor: '#FAF8F9' }}>
        <Box width="30%" margin="0 auto">
          <Grid
            default="auto auto auto auto auto"
            md="minmax(auto, 300px)  minmax(auto, 300px) auto auto max-content"
            sm="1fr 1fr 1fr 1fr 1fr"
            width="50%"
          >
            <Box>
              <Text color={Theme.PrimaryColor}>Class Level</Text>
            </Box>
            <span>
              <i className="saf-arrow-right-3" />
            </span>

            <Box>
              <Text color={Theme.PrimaryColor}>Class Arm</Text>
            </Box>
            <span>
              <i className="saf-arrow-right-3" />
            </span>

            <Box>
              <Text bold color={Theme.PrimaryColor}>
                Session & Term
              </Text>
            </Box>
          </Grid>
        </Box>
      </Box>
      <Box width={width} margin="0 auto">
        <Spacer space={20} />
        <Box pad="30px 10px 5px" style={{ textAlign: 'left' }}>
          <Text>Select current academic session to setup</Text>
          <Box pad="20px 0">
            <Select
              spaceTop
              width={300}
              label="Select Session"
              placeholder="Select academic session"
            />
          </Box>
        </Box>
        <Spacer space={20} />
        <hr style={{ border: '0.2px solid #DFE8F7' }} />

        <Spacer space={20} />
        <Box pad="30px 10px" style={{ textAlign: 'left' }}>
          <Text>Select current term to setup</Text>
          <Box pad="20px 0">
            <Select spaceTop width={300} label="Select Term" placeholder="Select academic term" />
          </Box>
          <Grid default="auto auto" md="auto auto" sm="1fr">
            <Box>
              <DatePicker width="100%" label="Term Start Date" />
            </Box>
            <Box>
              <DatePicker width="100%" label="Term End Date" />
            </Box>
          </Grid>
        </Box>
        <Spacer space={20} />
        <Box pad="15px 0">
          <Button
            spaceRight
            pale
            height={40}
            width={100}
            pad="0 20px"
            color="grey"
            fontColor="grey"
            onClick={() => {
              handlePrevClick();
            }}
          >
            <Text size={Theme.H6}>Back</Text>
          </Button>
          <Button
            height={40}
            width={100}
            pad="0 20px"
            iconRight={<i className="flexibull-right" />}
            onClick={() => {
              handleNextClick();
            }}
          >
            <Text size={Theme.H6}>Finish</Text>
          </Button>
        </Box>
      </Box>
      <ClassArmModal open={modal} close={() => setModal(false)} />
    </Box>
  );
};

export default OnboardingClassSession;
