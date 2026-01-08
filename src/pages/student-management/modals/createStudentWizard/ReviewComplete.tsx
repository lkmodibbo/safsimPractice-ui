import { Box, Button, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { ProfileImg } from 'pages/staff-management/styles';
import { StudentBioType } from '../../student-interfaces';

type Props = {
  handleCreateStudent(): void;
  buttonProgress: boolean;
  view: number;
  setView: (val: number) => void;
  studentBio: StudentBioType;
  edit: boolean;
  studentProfileData: StudentBioType;
  handleSaveAndCreateAnother(): void;
  saveButtonLoading: boolean;
  goPrevious: () => void;
  profileImage: any;
};

type countryType = {
  label: string | undefined;
  value: string | undefined;
  iso3: string | undefined;
};

const ReviewAndComplete = ({
  handleCreateStudent,
  buttonProgress,
  view,
  setView,
  studentBio,
  edit,
  studentProfileData,
  handleSaveAndCreateAnother,
  saveButtonLoading,
  goPrevious,
  profileImage,
}: Props) => {
  function capitalizeFirstLetter(string: string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  function shortenEmail(string: string) {
    let email;
    if (string?.length > 16) {
      email = string.slice(0, 12);
      return `${email}...`;
    } else {
      return string;
    }
  }

  const countryFromData: countryType = {
    label: studentProfileData?.country?.name,
    value: studentProfileData?.country?.country_code,
    iso3: studentProfileData?.country?.iso3,
  };

  const countryFromBio: countryType = {
    label: studentBio?.country?.label,
    value: studentBio?.country?.country_code,
    iso3: studentBio?.country?.iso3,
  };

  return (
    <Box>
      <Box
        background="#FFF"
        margin="30px 0"
        style={{ borderRadius: '10px', border: '1px solid #D8D8E3' }}
      >
        <Box pad="0 40px">
          <Box pad="20px 0">
            <Text size="18px" bold>
              Section One: Bio Data
            </Text>
          </Box>
          <Box width="80%" margin="0 0 20px">
            <ProfileImg
              src={profileImage || studentBio?.profile_pic || studentProfileData.profile_pic}
              height="150px"
              width="150px"
              square
            />
          </Box>
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}`, padding: '20px 0' }}>
            <Grid default="1fr 1fr 1fr 1fr 1fr">
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  First Name
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.first_name || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Surname
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.surname || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Other Names
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.other_names || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Gender
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {(studentBio?.gender && capitalizeFirstLetter(studentBio.gender)) || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Date of Birth
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.dob ? moment(studentBio.dob).format('YYYY-MM-DD') : '--/--'}
                </Text>
              </Box>
            </Grid>
            <Grid default="1fr 1fr 1fr 1fr 1fr">
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Country
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {countryFromData?.label || countryFromBio?.label || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  State of Origin
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {(studentBio?.state && studentBio.state.label) || '--/--'}
                </Text>
              </Box>
              {studentBio?.city && (
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    City
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {studentBio?.city?.label || '--/--'}
                  </Text>
                </Box>
              )}
              {studentBio?.lga && (
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    LGA
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {studentBio?.lga?.label}
                  </Text>
                </Box>
              )}
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Weight(kg)
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.weight || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Height(cm)
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {studentBio?.height || '--/--'}
                </Text>
              </Box>
            </Grid>
          </Box>
          <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}`, padding: '20px 0' }}>
            <Grid default="1fr 1fr 1fr">
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#EEFBF2"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#1A8149">
                    <i className="saf-telephone" />
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Phone Number
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {studentBio?.phone || '--/--'}
                  </Text>
                </Box>
              </Box>
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#F0F7FE"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#387ADF">
                    <i className="saf-mail-02" />
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Email Address
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {shortenEmail(studentBio?.email) || '--/--'}
                  </Text>
                </Box>
              </Box>
              <Box
                display="flex"
                pad="10px 0"
                margin="0 20px 0 0"
                style={{ alignItems: 'center', gap: '8px' }}
              >
                <Box
                  display="flex"
                  height="46px"
                  width="46px"
                  background="#F5F2FF"
                  style={{
                    borderRadius: '999px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text size={Theme.H5} color="#9865CA">
                    <i className="saf-home" />
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Home/Contact Address
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {studentBio?.home_address
                      ? `${studentBio.home_address}${
                          studentBio.postal_code ? ', ' + studentBio.postal_code : ''
                        }`
                      : '--/--'}
                  </Text>
                </Box>
              </Box>
            </Grid>
          </Box>
        </Box>
      </Box>

      <Box pad="0 0 20px 0" align="right">
        <Button
          pale
          color="rgba(0,0,0,0)"
          fontColor="#777"
          iconLeft={<i className="flexibull-angle-left" />}
          spaceRight
          onClick={() => goPrevious()}
          height={48}
          width={120}
          style={{ marginBottom: '15px' }}
          // disabled={elem.props.disable || index === 0}
        >
          Previous
        </Button>
        {edit ? null : (
          <Button
            pale
            height={48}
            width={180}
            spaceRight
            progress={saveButtonLoading}
            onClick={handleSaveAndCreateAnother}
            style={{ marginBottom: '15px' }}
          >
            Save and Create another
          </Button>
        )}
        <Button
          height={48}
          width={120}
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleCreateStudent}
          progress={buttonProgress}
        >
          Finish
        </Button>
      </Box>
    </Box>
  );
};

export default ReviewAndComplete;
