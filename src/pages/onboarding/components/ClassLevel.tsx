import { Box, Button, Checkbox, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import side from 'assets/check-side.svg';
import { Theme } from 'config/theme';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import ClassLevelModal from '../modals/ClassLevelModal';
import { Props } from './interfaces';

const OnboardingClassLevel = ({ handleNextClick, handlePrevClick }: Props) => {
  const width = useBreakpointValue({ base: '97%', md: '45%' });
  const [modal, setModal] = useState<boolean>(false);
  const [selectNursery, setSelectNursery] = useState<boolean>(false);
  const [selectPrimary, setSelectPrimary] = useState<boolean>(false);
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
              <Text bold color={Theme.PrimaryColor}>
                Class Level
              </Text>
            </Box>
            <span>
              <i className="saf-arrow-right-3" />
            </span>

            <Box>
              <Text>Class Arm</Text>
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
        <Box pad="30px 10px" style={{ textAlign: 'left' }}>
          <Text>
            Select the class level setup that is applicable to your school.{' '}
            <span
              style={{ cursor: 'pointer', color: '#9D9DB7', textDecoration: 'underline' }}
              onClick={() => setModal(true)}
            >
              What is class level?
            </span>
          </Text>
        </Box>
        <Box
          pad="10px 30px 20px 30px"
          style={{
            backgroundColor: '#FAF8F9',
            border: selectNursery ? `1px solid ${Theme.PrimaryColor}` : 'none',
            boxShadow: selectNursery ? `0 0 3px 0 ${Theme.PrimaryColor}` : 'none',
          }}
        >
          <Box>
            <Checkbox
              label="Nursery"
              size="15px"
              onChange={() => setSelectNursery(!selectNursery)}
            />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="Nursery 1" size="15px" checked={selectNursery} />
            <Checkbox label="Nursery 2" size="15px" checked={selectNursery} />
          </Box>
        </Box>
        <Spacer space={30} />
        <Box
          pad="10px 30px 20px 30px"
          style={{
            backgroundColor: '#FAF8F9',
            border: selectPrimary ? `1px solid ${Theme.PrimaryColor}` : 'none',
            boxShadow: selectPrimary ? `0 0 3px 0 ${Theme.PrimaryColor}` : 'none',
          }}
        >
          <Box>
            <Checkbox
              label="Primary"
              size="15px"
              onChange={() => setSelectPrimary(!selectPrimary)}
            />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="Primary 1" size="15px" checked={selectPrimary} />
            <Checkbox label="Primary 2" size="15px" checked={selectPrimary} />
            <Checkbox label="Primary 3" size="15px" checked={selectPrimary} />
            <Checkbox label="Primary 4" size="15px" checked={selectPrimary} />
            <Checkbox label="Primary 5" size="15px" checked={selectPrimary} />
            <Checkbox label="Primary 6" size="15px" checked={selectPrimary} />
          </Box>
        </Box>
        <Spacer space={30} />
        <Box pad="10px 30px 20px 30px" style={{ backgroundColor: '#FAF8F9' }}>
          <Box>
            <Checkbox label="Grade" size="15px" />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="Grade 1" size="15px" />
            <Checkbox label="Grade 2" size="15px" />
            <Checkbox label="Grade 3" size="15px" />
            <Checkbox label="Grade 4" size="15px" />
            <Checkbox label="Grade 5" size="15px" />
            <Checkbox label="Grade 6" size="15px" />
          </Box>
        </Box>
        <Spacer space={30} />
        <Box pad="10px 30px 20px 30px" style={{ backgroundColor: '#FAF8F9' }}>
          <Box>
            <Checkbox label="Secondary" size="15px" />
          </Box>
          <Box pad="0 10px" display="flex">
            <img src={side} height={26} />
            <Checkbox label="JSS 1" size="15px" />
            <Checkbox label="JSS 2" size="15px" />
            <Checkbox label="JSS 3" size="15px" />
            <Checkbox label="SS 1" size="15px" />
            <Checkbox label="SS 2" size="15px" />
            <Checkbox label="SS 3" size="15px" />
          </Box>
        </Box>
        <Spacer space={20} />
        <Box pad="15px 0">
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
      <ClassLevelModal open={modal} close={() => setModal(false)} />
    </Box>
  );
};

export default OnboardingClassLevel;
