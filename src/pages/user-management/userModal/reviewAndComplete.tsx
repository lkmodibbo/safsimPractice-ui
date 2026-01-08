import { Box, Button, Grid, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import React from 'react';
import { ReviewAndCompleteProps } from '../interface';

const ReviewAndComplete: React.FC<ReviewAndCompleteProps> = ({
  setView,
  view,
  userBio,
  buttonLoading,
  saveButtonLoading,
  handleEditUser,
  usertype,
}) => {
  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  return (
    <Box pad="17px 30px">
      <Box pad="17px 30px">
        <Box align="center">
          <Text block size="25px">
            Review and Submit
          </Text>{' '}
          <Text size="14px">Confirm the details </Text>
        </Box>

        <Box
          background="#FFF"
          margin="30px 0"
          pad="15px 0 0 0"
          style={{ borderRadius: '15px', border: '1px solid #D8D8E3' }}
        >
          <Box pad="0 40px">
            <Box pad="20px 0">
              <Text size="18px">Section One: Bio Data</Text>
            </Box>
            <Box>
              <Grid default="50% 50%">
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.first_name}
                  </Text>
                  <Text color="#737373" size="12px">
                    First Name
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.surname}
                  </Text>
                  <Text color="#737373" size="12px">
                    Surname
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.other_names}
                  </Text>
                  <Text color="#737373" size="12px">
                    Other Name
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.email}
                  </Text>
                  <Text color="#737373" size="12px">
                    Email Address
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.phone}
                  </Text>
                  <Text color="#737373" size="12px">
                    Phone Number
                  </Text>
                </Box>
                <Box pad="10px 0" display={usertype === 'parent' ? 'none' : 'inherit'}>
                  <Text size="14px" block>
                    {moment(userBio.dob).format('YYYY-MM-DD')}
                  </Text>
                  <Text color="#737373" size="12px">
                    Date of Birth
                  </Text>
                </Box>
                <Box pad="10px 0" display={usertype === 'parent' ? 'none' : 'inherit'}>
                  <Text size="14px" block>
                    {userBio.marital_status && userBio.marital_status.label}
                  </Text>
                  <Text color="#737373" size="12px">
                    Marital Status
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.country && userBio.country.label}
                  </Text>
                  <Text color="#737373" size="12px">
                    Country
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.state && userBio.state.label}
                  </Text>
                  <Text color="#737373" size="12px">
                    State of Origin
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.lga && userBio.lga.label}
                  </Text>
                  <Text color="#737373" size="12px">
                    LGA
                  </Text>
                </Box>
                <Box pad="10px 0" display={usertype === 'parent' ? 'inherit' : 'none'}>
                  <Text size="14px" block>
                    {userBio.occupation}
                  </Text>
                  <Text color="#737373" size="12px">
                    Occupation
                  </Text>
                </Box>
              </Grid>
              <Grid default="100%">
                <Box pad="10px 0">
                  <Text size="14px" block>
                    {userBio.home_address}
                  </Text>
                  <Text color="#737373" size="12px">
                    Home/Contact Address
                  </Text>
                </Box>
              </Grid>
            </Box>
          </Box>

          <Box margin="30px 0" width="100%" style={{ borderBottom: '1px dashed #D8D8E3' }} />

          <Box pad="20px 40px">
            <Box pad="0 0 20px">
              <Text size="18px">Section Two: Other Information</Text>
            </Box>
            <Box>
              <Box margin="20px 0 0 0">
                <Text bold block size="13px">
                  {' '}
                  Next of Kin
                </Text>
                <Grid default="30% 30% 30%">
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_first_name || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      First Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_surname || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Surname
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_other_name || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Other Name
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio?.nok_email || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Email Address
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_phone || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Phone Number
                    </Text>
                  </Box>
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_relationship || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Relationship
                    </Text>
                  </Box>
                </Grid>
                <Grid default="100%">
                  <Box pad="10px 0">
                    <Text size="14px" block>
                      {userBio.nok_address || '--/--'}
                    </Text>
                    <Text color="#737373" size="12px">
                      Home/Contact Address
                    </Text>
                  </Box>
                </Grid>
              </Box>
            </Box>
          </Box>

          {/* disclaimer section */}
          <Box
            background={Theme.PrimaryFade}
            pad="40px"
            style={{ borderBottomLeftRadius: '15px', borderBottomRightRadius: '15px' }}
          >
            <Text color="">
              Your changes will be submitted once you click the Finish button, ensure all the
              details are correct and verified before proceeding. If any details are{' '}
              <b>Incorrect</b> please click the previous button to go back to the relevant page and
              correct it.
            </Text>
          </Box>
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
        >
          Previous
        </Button>

        <Button
          height={48}
          width={120}
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleEditUser}
          progress={saveButtonLoading}
        >
          Finish
        </Button>
      </Box>
    </Box>
  );
};

export default ReviewAndComplete;
