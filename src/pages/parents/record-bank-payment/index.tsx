import { Avatar, Box, Button, Grid, Input, Select, Spacer, Text } from '@flexisaf/flexibull2';
import LogoSM from 'assets/logo-sm.png';
import Pattern1 from 'assets/pattern-1.svg';
import Pattern2 from 'assets/pattern-2.svg';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { Theme } from 'config/theme';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';

const Divider = styled.div`
  margin: auto;
  margin-top: 80px;
  width: 80%;
  position: relative;

  & .line {
    overflow: hidden;
    height: 20px;

    &::after {
      content: '';
      display: block;
      margin: -25px auto 0;
      width: 100%;
      height: 25px;
      border-radius: 125px/12px;
      box-shadow: 0 0 8px ${Theme.PrimaryGrey};
    }
  }
`;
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
  position: absolute;
  bottom: 100%;
  margin-bottom: -23px;
  left: 50%;
  margin-left: -30px;
`;

interface IValues {
  phone: string;
  gender: 'FEMALE' | 'MALE' | undefined;
  first_name: string;
  last_name: string;
  email: string;
}

const OfflineBankPayment = () => {
  const width = useBreakpointValue({ base: '90vw', md: '50vw' });

  return (
    <Box background={Theme.PrimaryFade} style={{ position: 'relative' }}>
      <Box margin="46px auto 100px" width={width} style={{ zIndex: '2' }}>
        <Box align="center">
          <Avatar size="90px" round name="School name here" />
          <Spacer />
          <Box>
            <Text bold block size="15px">
              School name here
            </Text>
            <Spacer />
            <Text block color={Theme.PrimaryGrey} size="13px">
              school motto
            </Text>
          </Box>

          <Spacer space={50} />
          <Text block bold size={width === '90vw' ? '20px' : '30px'}>
            Record Payment
          </Text>
          <Spacer />
          <Text size="13px" style={{ lineHeight: '24px' }}>
            Record evidence of payment at any of the school’s bank
          </Text>
        </Box>
      </Box>

      {/* bank details */}
      <Box margin="60px auto" width={width}>
        <Box margin="0 0 60px" align="center">
          <Box pad="0 0 30px" align="center">
            <Divider>
              <div className="line"></div>
              <SectionBubble>
                <i className="saf-bank" />
                {/* <i className="saf-tag-user" /> */}
              </SectionBubble>
            </Divider>
          </Box>

          <Text block size="15px">
            Bank Information
          </Text>
          <Spacer />
          <Text color={Theme.PrimaryGrey}>
            Provide the information of the bank and the account payment was made too
          </Text>
        </Box>

        <Box margin="auto" width="80%">
          <Grid default="1fr" md="1fr" sm="1fr">
            <Select
              spaceTop
              label="School Bank"
              required
              options={[
                { label: 'Access bank', value: 'Access bank' },
                { label: 'Union bank', value: 'Union bank' },
                { label: 'Standard chartered bank', value: 'Standard chartered bank' },
              ]}
              style={{ width: '100%' }}
            />
          </Grid>
          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
            <Input
              placeholder="Enter account name"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="School Account name"
              required
              block={false}
            />
            <Input
              placeholder="Enter account number"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="School Account number"
              required
              block={false}
            />
          </Grid>
          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
            <Input
              placeholder="Enter teller number"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Teller no."
              required
              block={false}
            />
            <Input
              placeholder="Enter amount"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Amount Paid"
              required
              block={false}
              type="currency"
              currency="NGN"
            />
          </Grid>
          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
            <Box margin="13px 0 0">
              <DatePicker label="Payment date" width="100%" />
            </Box>
          </Grid>
        </Box>
      </Box>

      {/* payers information */}
      <Box margin="60px auto" width={width}>
        <Box margin="0 0 60px" align="center">
          <Box pad="0 0 30px" align="center">
            <Divider>
              <div className="line"></div>
              <SectionBubble>
                <i className="saf-tag-user" />
              </SectionBubble>
            </Divider>
          </Box>

          <Text block size="15px">
            Payer Information
          </Text>
          <Spacer />
          <Text color={Theme.PrimaryGrey}>Provide your personal and contact information</Text>
        </Box>

        <Box margin="auto" width="80%">
          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
            <Input
              placeholder="Enter your firstname"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="First name"
              required
              block={false}
            />
            <Input
              placeholder="Enter your lastname"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Last name"
              required
              block={false}
            />
          </Grid>
          <Grid default="1fr 1fr" md="1fr 1fr" sm="1fr">
            <Input
              placeholder="Enter email address"
              spaceTop="35px"
              spaceRight
              width="100%"
              label="Email address"
              required
              type="email"
              block={false}
            />
            <Box margin="35px 0 0">
              <PhoneNumberInput width="100%" required label="WhatsApp number" />
            </Box>
          </Grid>
        </Box>
      </Box>

      {/* paying for */}
      <Box margin="60px auto" width={width}>
        <Box margin="0 0 60px" align="center">
          <Box pad="0 0 30px" align="center">
            <Divider>
              <div className="line"></div>
              <SectionBubble>
                <i className="saf-user-cirlce-add" />
              </SectionBubble>
            </Divider>
          </Box>
          <Text block size="15px">
            Select child(ren) you are paying for
          </Text>
          <Spacer />
          <Text color={Theme.PrimaryGrey}>
            Select your child(ren) in the school you are making payment for{' '}
          </Text>
        </Box>

        <Box margin="auto" width="80%">
          <Grid default="auto max-content " md="1fr max-content" sm="1fr">
            <Box>
              <Box margin="0 0 5px 0">
                <Text block uppercase size="0.9em" style={{ fontWeight: '600' }}>
                  SELECT CHILD
                </Text>
                <Text style={{ textTransform: 'lowercase', fontWeight: '500' }}>
                  Search out and select your child
                </Text>
              </Box>
              <Select
                spaceTop="8px"
                spaceBottom={width === '90vw' ? '10px' : '0px'}
                //   width={mobile ? '90vw' : 250}
                style={{ width: width === '90vw' ? '100%' : '250px' }}
                elementOptions={''}
              />
            </Box>
            <Box>
              {' '}
              <Button
                spaceLeft={width === '90vw' ? false : true}
                iconLeft={<i className="saf-profile-add" />}
                style={{
                  marginTop: width === '90vw' ? '-15px' : '43px',
                  marginBottom: width === '90vw' ? '15px' : '0px',
                  width: width === '90vw' ? '100%' : 'auto',
                }}
              >
                Add to list
              </Button>
            </Box>
          </Grid>

          <Box></Box>
        </Box>
      </Box>

      <Box align="center" margin="100px auto 60px" width={width === '90vw' ? '70vw' : '20vw'}>
        <Button spaceRight pale color={Theme.PrimaryFontColor} fontColor={Theme.PrimaryFontColor}>
          Reset form
        </Button>
        <Button color={Theme.PrimaryGreen}>Submit record</Button>
      </Box>

      <Box align="center">
        <img src={LogoSM} />
        <Spacer />
        <Text block color={Theme.PrimaryGrey}>
          Powered by <b>SAFSIMS</b>
        </Text>
        <Spacer space={5} />
        <Text block color={Theme.PrimaryGrey}>
          Making learning and school administration easy.
        </Text>
      </Box>

      <img
        src={Pattern1}
        height={width === '90vw' ? '220px' : '503px'}
        style={{
          position: 'absolute',
          top: '200px',
          right: width === '90vw' ? '-120px' : '-200px',
          zIndex: 0,
        }}
      />
      <img
        src={Pattern2}
        height={width === '90vw' ? '220px' : '671px'}
        style={{
          position: 'absolute',
          top: width === '90vw' ? '600px' : '400px',
          left: width === '90vw' ? '-80px' : '-150px',
          zIndex: 0,
          display: width === '90vw' ? 'none' : 'block',
        }}
      />
    </Box>
  );
};

export default OfflineBankPayment;
