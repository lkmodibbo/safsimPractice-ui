import { Box, Button, Checkbox, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import side from 'assets/check-side.svg';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ClassArmModal from '../modals/ClassArmModal';
import { Props } from './interfaces';

const OnboardingClassArm = ({ handleNextClick, handlePrevClick }: Props) => {
  const width = useBreakpointValue({ base: '97%', md: '45%' });
  const [modal, setModal] = useState<boolean>(false);
  const [selectAlphabets, setSelectAlphabets] = useState<boolean>(false);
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
              <Text bold color={Theme.PrimaryColor}>
                Class Arm
              </Text>
            </Box>
            <span>
              <i className="saf-arrow-right-3" />
            </span>

            <Box>
              <Text>Session & Term</Text>
            </Box>
          </Grid>
        </Box>
      </Box>
      <Box width={width} margin="0 auto">
        <Spacer space={20} />
        <Box pad="30px 10px 5px" style={{ textAlign: 'left' }}>
          <Text>
            Do you have class arms in your school.{' '}
            <span
              style={{ cursor: 'pointer', color: '#9D9DB7', textDecoration: 'underline' }}
              onClick={() => setModal(true)}
            >
              What is class arm?
            </span>
          </Text>
          <Box display="flex">
            <Checkbox label="Yes" size="15px" />
            <Checkbox label="No" size="15px" />
          </Box>
        </Box>
        <Spacer space={20} />
        <hr style={{ border: '0.2px solid #DFE8F7' }} />

        <Spacer space={30} />
        <Box pad="30px 10px" style={{ textAlign: 'left' }}>
          <Text>Select arm setup that is applicable to your school</Text>
        </Box>
        <Box
          pad="10px 30px 20px 30px"
          style={{
            backgroundColor: '#FAF8F9',
            border: selectAlphabets ? `1px solid ${Theme.PrimaryColor}` : 'none',
            boxShadow: selectAlphabets ? `0 0 3px 0 ${Theme.PrimaryColor}` : 'none',
          }}
        >
          <Box>
            <Checkbox
              label="Alphabets"
              size="15px"
              onChange={() => setSelectAlphabets(!selectAlphabets)}
            />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="A" size="15px" checked={selectAlphabets} />
            <Checkbox label="B" size="15px" checked={selectAlphabets} />
            <Checkbox label="C" size="15px" checked={selectAlphabets} />
            <Checkbox label="D" size="15px" checked={selectAlphabets} />
            <Checkbox label="E" size="15px" checked={selectAlphabets} />
            <Checkbox label="F" size="15px" checked={selectAlphabets} />
          </Box>
        </Box>
        <Spacer space={30} />
        <Box pad="10px 30px 20px 30px" style={{ backgroundColor: '#FAF8F9' }}>
          <Box>
            <Checkbox label="Colour" size="15px" />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="Blue" size="15px" />
            <Checkbox label="Gold" size="15px" />
            <Checkbox label="Red" size="15px" />
            <Checkbox label="Purple" size="15px" />
            <Checkbox label="Indigo" size="15px" />
            <Checkbox label="Green" size="15px" />
          </Box>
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
            onClick={() => {
              handleNextClick();
            }}
          >
            <Text size={Theme.H6}>Next</Text>
          </Button>
        </Box>
      </Box>
      <ClassArmModal open={modal} close={() => setModal(false)} />
    </Box>
  );
};

export default OnboardingClassArm;
