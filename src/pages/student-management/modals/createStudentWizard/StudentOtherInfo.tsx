import React from 'react';
import { Box, Text, Button, Grid, Input, TextArea, Spacer, Select } from '@flexisaf/flexibull2';
import { createForm } from 'rc-form';
import { ParentCard } from 'pages/staff-management/styles';

type Props = {
  form;
  view: number;
  setView: (val: number) => void;
  saveStudentOtherInfo?;
  studentOtherInfo?;
};
const StudentOtherInformation = ({ view, setView }: Props) => {
  return (
    <Box pad="17px 30px">
      <Box align="center" margin="0 0 40px 0">
        <Text size="25px">Other Information</Text>
      </Box>

      <Box pad="20px 0">
        <Text block bold size="14px" style={{ margin: '5px 0' }}>
          Club, Hostel and House
        </Text>
        <Text block size="11px">
          {' '}
          Select the clubs, hostel and the school house the student will belong to.{' '}
        </Text>
        <Spacer />
        <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

        <Box margin="20px 0 0 0" pad="25px 0">
          <Select
            isMulti
            closeMenuOnSelect={false}
            label="Club"
            placeholder="Select club"
            width={300}
          />
        </Box>
        <Box pad="25px 0">
          <Select label="Hostel" placeholder="Select hostel" width={300} />
        </Box>
        <Box pad="25px 0">
          <Select label="House" placeholder="Select house" width={300} />
        </Box>
      </Box>
      <Box>
        <Text block bold size="14px" style={{ margin: '5px 0' }}>
          Medical Details
        </Text>
        <Text block size="11px">
          {' '}
          Fill the field below to provide your next of kin information.{' '}
        </Text>
        <Spacer />
        <Box style={{ borderBottom: '1px solid #d1d1d1' }} />

        <Box pad="25px 0">
          <Grid default="100%">
            <Box>
              <ParentCard>
                <Box margin="0 0 40px">
                  <Input width="100%" placeholder="Enter medical issue" label="medical issue" />
                </Box>
                <Box margin="40px 0">
                  <TextArea
                    placeholder="Enter medical note"
                    label="medical note"
                    width="100%"
                    height="200px"
                  />
                </Box>
              </ParentCard>
              <Box align="right">
                <Button> Add another </Button>
              </Box>
            </Box>
          </Grid>
        </Box>
      </Box>
      <Box pad="30px 0" align="right">
        <Button
          pale
          color="rgba(0,0,0,0)"
          fontColor="#777"
          iconLeft={<i className="flexibull-angle-left" />}
          spaceRight
          onClick={() => setView(view - 1)}
          height={48}
          width={120}
          // disabled={elem.props.disable || index === 0}
        >
          Previous
        </Button>

        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={() => setView(view + 1)}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default createForm()(StudentOtherInformation);
