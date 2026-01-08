import { Box, Button, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import moment from 'moment';
import { IOtherInfo, IStaffBio } from 'pages/staff-management/staff-interfaces';
import { Img, ProfileImg } from '../../styles';

interface IReviewAndComplete {
  setView: (val: number) => void;
  view: number;
  staffBio: IStaffBio;
  otherInfo: IOtherInfo;
  buttonLoading: boolean;
  handleCreateStaff: () => void;
  edit: boolean;
  saveButtonLoading: boolean;
  handleSaveAndCreateAnother: () => void;
  goPrevious: () => void;
  profileImage: any;
}

const ReviewAndComplete = ({
  setView,
  view,
  staffBio,
  otherInfo,
  buttonLoading,
  handleCreateStaff,
  edit,
  saveButtonLoading,
  handleSaveAndCreateAnother,
  goPrevious,
  profileImage,
}: IReviewAndComplete) => {
  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  function shortenEmail(string) {
    let email;
    if (string?.length > 16) {
      email = string.slice(0, 12);
      return `${email}...`;
    } else {
      return string;
    }
  }

  return (
    <Box>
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
            <Box display="flex" margin="0 0 20px">
              <Box>
                <ProfileImg square src={staffBio?.image} height="150px" width="150px" />
              </Box>

              <Box>
                <Img
                  src={profileImage || staffBio?.signature}
                  alt="Signature"
                  // style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '5px' }}
                />
              </Box>
            </Box>
            <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}`, padding: '20px 0' }}>
              <Grid default="1fr 1fr 1fr 1fr 1fr">
                <Box pad="10px 0">
                  <Text color="#737373" size="12px" block>
                    First Name
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {staffBio?.first_name || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px" block>
                    Surname
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {staffBio?.surname || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px" block>
                    Other Name
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {staffBio?.other_names || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px" block>
                    Gender
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {(staffBio.gender && capitalizeFirstLetter(staffBio.gender)) || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px" block>
                    Date of Birth
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {staffBio.dob ? moment(staffBio.dob).format('YYYY-MM-DD') : '--/--'}
                  </Text>
                </Box>
              </Grid>
              <Grid default="1fr 1fr 1fr 1fr 1fr">
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Marital Status
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {(staffBio.marital_status && staffBio.marital_status.label) || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Country
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {(staffBio.country && staffBio.country.label) || '--/--'}
                  </Text>
                </Box>
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    State of Origin
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {(staffBio.state && staffBio.state.label) || '--/--'}
                  </Text>
                </Box>
                {staffBio.city && (
                  <Box pad="10px 0">
                    <Text color="#737373" size="12px">
                      City
                    </Text>
                    <Spacer space={8} />
                    <Text size="14px" block bold>
                      {staffBio.city.label || '--/--'}
                    </Text>
                  </Box>
                )}
                {staffBio.lga && (
                  <Box pad="10px 0">
                    <Text color="#737373" size="12px">
                      LGA
                    </Text>
                    <Spacer space={8} />
                    <Text size="14px" block bold>
                      {staffBio.lga.label || '--/--'}
                    </Text>
                  </Box>
                )}
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    Staff Type
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block bold>
                    {(staffBio.staff_type && capitalizeFirstLetter(staffBio.staff_type)) || '--/--'}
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
                      {staffBio?.phone || '--/--'}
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
                      {shortenEmail(staffBio?.email) || '--/--'}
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
                      {staffBio.home_address
                        ? `${staffBio.home_address}${
                            staffBio.postal_code ? ', ' + staffBio.postal_code : ''
                          }`
                        : '--/--'}
                    </Text>
                  </Box>
                </Box>
              </Grid>
            </Box>
          </Box>
          {
            // The task was to remove the whole Class & Subjects section but I commented the code,
            // when we comeback to work on the section we don't need to write everything from scratch.
            //    <Box margin="30px 0" width="100%" style={{ borderBottom: "1px dashed #D8D8E3" }} />
            //     <Box pad="20px 40px">
            //         <Box pad="20px 0"><Text size="18px">Section Two: Class & Subjects</Text></Box>
            //         <Box>
            //             <Table firstColBorder noBackground>
            //                 <table>
            //                     <thead>
            //                         <tr>
            //                             <td><Text block bold size="15px" style={{ padding: "0 0 10px 20px" }}>SUBJECTS</Text></td>
            //                             <td><Text block bold size="15px" style={{ padding: "0 0 10px 20px" }}>CLASSES</Text></td>
            //                         </tr>
            //                     </thead>
            //                     <tbody>
            //                         <tr>
            //                             <td>
            //                                 <Text block bold size="15px">Mathematics</Text>
            //                                 <Text block size="13px">Supervisor - Mr. Tony Tednor Adeleke</Text>
            //                             </td>
            //                             <td>
            //                                 <Text block size="15px"> Jss 3 Gold </Text>
            //                             </td>
            //                         </tr>
            //                         <tr>
            //                             <td>
            //                                 <Text block bold size="15px">Mathematics</Text>
            //                                 <Text block size="13px">Supervisor - Mr. Tony Tednor Adeleke</Text>
            //                             </td>
            //                             <td>
            //                                 <Text block size="15px"> Jss 3 Gold </Text>
            //                             </td>
            //                         </tr>
            //                         <tr>
            //                             <td>
            //                                 <Text block bold size="15px">Mathematics</Text>
            //                                 <Text block size="13px">Supervisor - Mr. Tony Tednor Adeleke</Text>
            //                             </td>
            //                             <td>
            //                                 <Text block size="15px"> Jss 3 Gold </Text>
            //                             </td>
            //                         </tr>
            //                     </tbody>
            //                 </table>
            //             </Table>
            //             <Box margin="20px 0 0 0">
            //                 <Text bold block size="13px"> Assigned Classes</Text>
            //                 <Box margin="12px 0 0 0">
            //                     <Tag color={Theme.PrimaryGrey} spaceRight>
            //                         Testing me
            //                                 </Tag>
            //                     <Tag color={Theme.PrimaryGrey} spaceRight>
            //                         Testing me
            //                                 </Tag>
            //                     <Tag color={Theme.PrimaryGrey} spaceRight>
            //                         Testing me
            //                                 </Tag>
            //                 </Box>
            //             </Box>
            //         </Box>
            //     </Box>
          }
        </Box>
        <Box
          pad="20px 40px"
          style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, borderRadius: '10px' }}
        >
          <Box pad="20px 0">
            <Text size="18px" bold>
              Section Two: Next of Kin
            </Text>
          </Box>

          <Box pad="0 0 20px">
            <Grid default="1fr 1fr 1fr 1fr 1fr">
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  First Name
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {otherInfo.nok_first_name || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Surname
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {otherInfo.nok_surname || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Other Name
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {otherInfo.nok_other_name || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Relationship
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {otherInfo.nok_relationship || '--/--'}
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
                    {otherInfo.nok_phone || '--/--'}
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
                    {shortenEmail(otherInfo?.nok_email) || '--/--'}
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
                    Home / Contact Address
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {otherInfo.nok_address || '--/--'}
                  </Text>
                </Box>
              </Box>
            </Grid>
          </Box>
          <Box></Box>
        </Box>
      </Box>
      <Box pad="0 0 20px 0" align="right" margin="20px 0">
        <Button
          pale
          color="rgba(0,0,0,0)"
          fontColor="#777"
          iconLeft={<i className="flexibull-angle-left" />}
          spaceRight
          onClick={() => goPrevious?.()}
          height={48}
          width={120}
          style={{ marginBottom: '15px' }}
        >
          Previous
        </Button>
        {edit ? null : (
          <Button
            pale
            height={48}
            width={180}
            progress={saveButtonLoading}
            spaceRight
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
          onClick={handleCreateStaff}
          progress={buttonLoading}
        >
          Finish
        </Button>
      </Box>
    </Box>
  );
};

export default ReviewAndComplete;
