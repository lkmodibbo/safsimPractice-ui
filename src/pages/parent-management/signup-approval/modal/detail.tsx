import { Avatar, Box, Button, Grid, Loader, SideSheet, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { ParentSignupDto } from 'generated';
import styled from 'styled-components';
import useParentRequestApproval from '../hooks/useParentRequestApproval';
import useSingleSignupRequestGet from '../hooks/useSingleSignupRequestGet';

type Props = {
  open: boolean;
  close: () => void;
  activeRequest?: ParentSignupDto;
  updateSignUpRequests: (data: ParentSignupDto) => void;
  onDelete: () => void;
};

const SectionBubble = styled.div`
  height: 45px;
  width: 45px;
  background-color: ${Theme.PrimaryBorderColor};
  border-radius: 100px;
  color: ${Theme.PrimaryFontColor};
  font-size: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SignupDetail = ({ open, close, activeRequest, updateSignUpRequests, onDelete }: Props) => {
  const { loadingRequest, signupRequest } = useSingleSignupRequestGet({
    id: activeRequest?.parent_id,
  });

  const { handleApproval, loading } = useParentRequestApproval();

  const callback = (status) => {
    updateSignUpRequests({
      ...activeRequest!,
      status,
    });
    close();
  };

  return (
    <SideSheet open={open} onClose={close}>
      {loadingRequest ? (
        <Box pad="150px 0">
          <Loader section color={Theme.PrimaryColor} />
        </Box>
      ) : (
        <>
          {activeRequest?.status === 'PENDING' && (
            <Box pad="30px">
              <Grid default="auto max-content max-content" alignItems="center">
                <Text size="18px">Parent SignUp Details</Text>
                <Button
                  onClick={onDelete}
                  color={Theme.PrimaryRed}
                  progress={loading}
                  iconLeft={<i className="saf-dislike" />}
                  spaceRight
                >
                  Decline
                </Button>
                <Button
                  onClick={() => {
                    handleApproval({
                      id: signupRequest?.parent_id || '',
                      status: {
                        status: 'APPROVED',
                      },
                      callback: () => callback('APPROVED'),
                    });
                  }}
                  color="#0066F5"
                  progress={loading}
                  iconRight={<i className="saf-like-1" />}
                >
                  Approve
                </Button>
              </Grid>
            </Box>
          )}

          <Box>
            <Box pad="30px" display="flex" style={{ alignItems: 'center' }}>
              <SectionBubble>
                <i className="saf-tag-user" />
              </SectionBubble>
              <Box margin="0 10px">
                <Text block size="15px">
                  Parent Information
                </Text>
                <Text color={Theme.PrimaryGrey}>
                  Personal and contact information provided by the parents
                </Text>
              </Box>
            </Box>
            <Grid default="1fr 1fr 1fr" gap="0">
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {signupRequest?.first_name}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  First Name
                </Text>
              </Box>
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {signupRequest?.last_name}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  Last Name
                </Text>
              </Box>
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {signupRequest?.phone}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  Active WhatsApp Number
                </Text>
              </Box>
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {signupRequest?.email}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  Email Address
                </Text>
              </Box>
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600', textTransform: 'capitalize' }}>
                  {signupRequest?.gender}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  Gender
                </Text>
              </Box>
              <Box pad="20px" style={{ border: `1px solid ${Theme.PrimaryBorderColor}` }}>
                <Text block size="14px" style={{ fontWeight: '600' }}>
                  {signupRequest?.parent_student_relationship_requests?.[0].relationship_type}
                </Text>
                <Spacer space={5} />
                <Text uppercase size="10px" style={{ fontWeight: '600' }}>
                  Relationship
                </Text>
              </Box>
            </Grid>
          </Box>

          <Box pad="30px">
            <Box pad="30px 0" display="flex" style={{ alignItems: 'center' }}>
              <SectionBubble>
                <i className="saf-user-cirlce-add" />
              </SectionBubble>
              <Box margin="0 10px">
                <Text block size="15px">
                  Child(ren) Information
                </Text>
                <Text color={Theme.PrimaryGrey}>Children selected by parent</Text>
              </Box>
            </Box>

            {signupRequest?.parent_student_relationship_requests?.map((child) => (
              <Box
                key={child?.student_id}
                background="#fff"
                display="flex"
                pad="15px"
                margin="5px 0"
                width="60%"
                style={{
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                  boxShadow: '0 3px 15px rgba(56, 58, 63, .2)',
                  position: 'relative',
                  alignItems: 'center',
                  borderRadius: Theme.SecondaryRadius,
                }}
              >
                <Box>
                  <Avatar
                    round
                    size="50px"
                    src={child?.profile_pic}
                    name={`${child?.first_name} ${child?.last_name}`}
                  />
                </Box>
                <Box margin="0 0 0 10px">
                  <Text block size="14px" style={{ fontWeight: '500' }}>
                    {child?.first_name} {child?.last_name}
                  </Text>
                  <Spacer space={5} />
                  <Text block color={Theme.PrimaryColor}>
                    {child?.student_school_id}
                  </Text>
                  <Spacer space={5} />
                  <Text>
                    {child?.class_level_name} {child?.arm_name}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </>
      )}
    </SideSheet>
  );
};

export default SignupDetail;
