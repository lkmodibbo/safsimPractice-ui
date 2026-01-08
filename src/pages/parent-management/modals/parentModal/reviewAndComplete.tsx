import { Box, Button, Grid, Spacer, Text } from '@flexisaf/flexibull2';
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import { ILinkedChild, IParentBio } from 'pages/parent-management/parent-interfaces';
import { ProfileImg } from '../../../staff-management/styles';

interface IReviewProps {
  setView: (val: number) => void;
  view: number;
  parentBio: IParentBio;
  linkedChildren: ILinkedChild[];
  buttonLoading: boolean;
  handleCreateParent: () => void;
  edit: boolean;
  saveButtonLoading: boolean;
  handleSaveAndCreateAnother: () => void;
  goPrevious: () => void;
  profileImage: any;
}
const ReviewAndComplete = ({
  setView,
  view,
  parentBio,
  linkedChildren,
  buttonLoading,
  handleCreateParent,
  edit,
  saveButtonLoading,
  handleSaveAndCreateAnother,
  goPrevious,
  profileImage,
}: IReviewProps) => {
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
              src={profileImage || parentBio?.image}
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
                  {parentBio?.first_name || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Surname
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {parentBio?.surname || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Other Names
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {parentBio?.other_names || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Gender
                </Text>
                <Spacer space={8} />
                <Text size="14px" block bold>
                  {(parentBio?.gender && capitalizeFirstLetter(parentBio.gender)) || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Occupation
                </Text>
                <Spacer space={8} />
                <Text size="14px" block>
                  {parentBio?.occupation || '--/--'}
                </Text>
              </Box>
            </Grid>
            <Grid default="1fr 1fr 1fr 1fr 1fr">
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  Country
                </Text>
                <Spacer space={8} />
                <Text size="14px" block>
                  {(parentBio?.country && parentBio?.country.label) || '--/--'}
                </Text>
              </Box>
              <Box pad="10px 0">
                <Text color="#737373" size="12px">
                  State of Origin
                </Text>
                <Spacer space={8} />
                <Text size="14px" block>
                  {(parentBio.state && parentBio.state.label) || '--/--'}
                </Text>
              </Box>
              {parentBio.city && (
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    City
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {parentBio?.city?.label || '--/--'}
                  </Text>
                </Box>
              )}
              {parentBio.lga && (
                <Box pad="10px 0">
                  <Text color="#737373" size="12px">
                    LGA
                  </Text>
                  <Spacer space={8} />
                  <Text size="14px" block>
                    {parentBio?.lga?.label || '--/--'}
                  </Text>
                </Box>
              )}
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
                    {parentBio?.phone || '--/--'}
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
                    {shortenEmail(parentBio?.email) || '--/--'}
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
                    {parentBio?.home_address
                      ? `${parentBio.home_address}${
                          parentBio.postal_code ? ', ' + parentBio.postal_code : ''
                        }`
                      : '--/--'}
                  </Text>
                </Box>
              </Box>
            </Grid>
          </Box>
        </Box>
      </Box>

      <Box
        background="#FFF"
        margin="30px 0"
        pad="15px 0 0 0"
        style={{ borderRadius: '10px', border: '1px solid #D8D8E3' }}
      >
        <Box pad="20px 40px">
          <Box pad="20px 0">
            <Text size="18px" bold>
              Section Two: Linked Children
            </Text>
          </Box>
          <Box>
            <Grid default="1fr 1fr 1fr 1fr 1fr">
              {linkedChildren &&
                linkedChildren.map((child) => {
                  return (
                    <UserCard pad="40px" key={child.student_id}>
                      <ProfileImg src={child.profile_pic} height="70px" width="70px" />
                      <Spacer />
                      <Text block bold size="16px">
                        {`${child.first_name} ${child.surname} ${child.other_names}`}{' '}
                      </Text>
                      <Spacer />
                      <Text size="14px">
                        {' '}
                        {child?.class_level_name
                          ? `${child?.class_level_name} ${child?.arm_name}`
                          : ''}
                      </Text>
                      <Spacer />
                      <Text size="12px" block>
                        {' '}
                        {child?.student_id}{' '}
                      </Text>
                    </UserCard>
                  );
                })}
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
          disabled={saveButtonLoading}
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleCreateParent}
          progress={buttonLoading}
        >
          Finish
        </Button>
      </Box>
    </Box>
  );
};

export default ReviewAndComplete;
