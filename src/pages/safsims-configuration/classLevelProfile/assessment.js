import { Box, Button, Datepicker, DropDown, Grid, Select, Table, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { Fragment, useState } from 'react';
import styled from 'styled-components';

const StyledDatepicker = styled(Datepicker)`
  background: transparent !important;
  outline: none;
  margin: 0 0 0 -10px;

  & .react-daterange-picker {
    border: none;
  }
`;

const Assessment = () => {
  const [dateDataRange, setDateDataRange] = useState('');
  return (
    <Box>
      <Grid default="minmax(auto, 300px) auto max-content max-content max-content">
        <Box>
          <Select placeholder="Select term" />
        </Box>
        <Box />
        <Box>
          <Button color="transparent" fontColor={Theme.PrimaryColor} height={35}>
            <Text>Replace Assessment</Text>
          </Button>
        </Box>
        <Box>
          <DropDown
            label={
              <Button
                color={Theme.PrimaryYellow}
                fontColor={Theme.PrimaryFontColor}
                height={35}
                iconRight={<i className="saf-copy" style={{ fontSize: '14px' }} />}
              >
                <Text>Copy timeframe from</Text>
              </Button>
            }
            menuAlign="bottom right"
          />
        </Box>
        <Box>
          <Button color={Theme.PrimaryFontColor} height={35}>
            <Text>Update entry timeframe</Text>
          </Button>
        </Box>
      </Grid>

      <Box>
        <Table cellPad="20px">
          <table>
            <thead style={{ border: 'none' }}>
              <tr>
                <th>S/N</th>
                <th>Assessment</th>
                <th></th>
                <th>Percentage</th>
                <th>Type</th>
                <td>Score entry timeframe</td>
              </tr>
            </thead>
            <tbody>
              <Fragment>
                <tr style={{ background: Theme.PrimaryFade, border: 'none' }}>
                  <td>
                    <Text bold size="14px">
                      {' '}
                      1{' '}
                    </Text>
                  </td>
                  <td>
                    <Text bold size="14px">
                      {' '}
                      Assessment name{' '}
                    </Text>
                  </td>
                  <td></td>
                  <td>
                    <Text bold size="14px">
                      {' '}
                      20%{' '}
                    </Text>
                  </td>
                  <td>
                    <Text bold size="14px">
                      {' '}
                      C.A
                    </Text>
                  </td>
                  <td>
                    <StyledDatepicker
                      range
                      height="37px"
                      onChange={(val) => setDateDataRange(val)}
                      value={dateDataRange}
                    />
                  </td>
                </tr>
                <Fragment>
                  <tr>
                    <td></td>
                    <td>Assessment breakdown name</td>
                    <td>12</td>
                    <td>23%</td>
                    <td></td>
                    <td></td>
                  </tr>
                </Fragment>
              </Fragment>
            </tbody>
          </table>
        </Table>
      </Box>
    </Box>
  );
};

export default Assessment;
