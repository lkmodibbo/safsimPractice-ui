import {
  Box,
  Button,
  Grid,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  RadioButton,
  Select,
  Spacer,
  Tabs,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { ImgUploader } from 'components/fileUploader';
import { UserCard } from 'components/userCard';
import { Theme } from 'config/theme';
import { onlyNumbers } from 'utils/utils';
import { ProfileImg } from '../../staff-management/styles';

const BioData = () => {
  return (
    <Box pad="10px 60px">
      <Grid default="30% 70%">
        <Box>
          <Box>
            <ImgUploader noBorder size="Maximum size 2.5mb" />
          </Box>
        </Box>
        <Box>
          <Grid default="repeat(2, 1fr)" md="repeat(2, 1fr)" sm="1fr">
            <Box pad="22px 0">
              <Text block bold uppercase size="0.9em">
                Gender
              </Text>
              <RadioButton label="Male" elevate="high" name="gender" />
              <RadioButton label="Female" elevate="high" name="gender" />
            </Box>
            <Box pad="22px 0" />
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter first name" label="First Name" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter Surname" label="Surname" />
            </Box>
            <Box pad="22px 0">
              <Input width="100%" placeholder="Enter Other name" label="Other Name" />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                type="email"
                placeholder="Enter email address"
                label="Email Address"
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                type="number"
                onKeyUp={(e) => onlyNumbers(e)}
                placeholder="Enter phone number"
                label="Phone Number"
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter Date of Birth"
                label="Date of Birth"
                type="date"
              />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select marital status"
                label="Marital Status"
                options={[
                  { label: 'Single', value: 'SINGLE' },
                  { label: 'Married', value: 'MARRIED' },
                ]}
              />
            </Box>
            <Box pad="22px 0">
              <Select block placeholder="Select country" label="Country" />
            </Box>
            <Box pad="22px 0">
              <Select block placeholder="Select state of origin" label="State of Origin" />
            </Box>
            <Box pad="22px 0">
              <Select
                block
                placeholder="Select local government area"
                label="Local Government Area"
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter occupation"
                label="Parent's Occupation"
                type="text"
              />
            </Box>
          </Grid>
          <Grid default="1fr">
            <Box pad="22px 0">
              <TextArea
                name="Enter home/contact address"
                label="Home Address"
                width="100%"
                height="200px"
              />
            </Box>
          </Grid>
          <Grid default="repeat(2, 1fr)" md="repeat(2, 1fr)" sm="1fr">
            <Box pad="22px 0">
              <Select block placeholder="Address Country" label="Select country of address" />
            </Box>
            <Box pad="22px 0">
              <Select block placeholder="Address State" label="Select state of address" />
            </Box>
          </Grid>
        </Box>
      </Grid>
    </Box>
  );
};

const LinkChild = () => {
  return (
    <Box pad="10px 60px">
      <Box>
        <Text block bold size="14px" style={{ margin: '5px 0' }}>
          Link Children
        </Text>
        <Text block size="11px">
          {' '}
          Select a child and the relationship this parent has with the Children.{' '}
        </Text>
        <Spacer />
        <Box style={{ borderBottom: '1px solid #d1d1d1' }} />
      </Box>

      <Box pad="25px 0" margin="30px 0 ">
        <Grid default="max-content max-content auto" md="max-content max-content auto" sm="1fr">
          <Select
            width="100%"
            spaceRight
            label="Search Child"
            options={[
              { label: 'My value', value: 'My value' },
              { label: 'My value2', value: 'My value2' },
              { label: 'My value3', value: 'My value3' },
            ]}
          />
          <Select
            width="100%"
            spaceRight
            label="Select Relationship"
            options={[
              { label: 'Father', value: 'Father' },
              { label: 'Mother', value: 'Mother' },
              { label: 'Uncle', value: 'Uncle' },
            ]}
          />
          <Box align="right">
            <Button spaceRight icon={<i className="saf-user-add" style={{ fontSize: '18px' }} />} />
          </Box>
        </Grid>
      </Box>

      <Box pad="25px 0" margin="30px 0">
        <Grid default="32% 32% 32%">
          <UserCard dashedBorder pad="40px" remove onClose={() => alert('clicked')}>
            <ProfileImg src="https://picsum.photos/112" height="110px" width="110px" />
            <Spacer />
            <Text block bold size="20px">
              {' '}
              Daphnie Ozioma{' '}
            </Text>
            <Spacer />
            <Text size="16px"> JSS 2 SILVER </Text>
            <Spacer />
            <Text size="12px"> CAM07010ST </Text>
          </UserCard>
          <UserCard dashedBorder pad="40px" remove onClose={() => alert('clicked')}>
            <ProfileImg src="https://picsum.photos/112" height="110px" width="110px" />
            <Spacer />
            <Text block bold size="20px">
              {' '}
              Marvelous Sylvester{' '}
            </Text>
            <Spacer />
            <Text size="16px"> JSS 2 SILVER </Text>
            <Spacer />
            <Text size="12px"> CAM07010ST </Text>
          </UserCard>
        </Grid>
      </Box>
    </Box>
  );
};

export default function EditParentModal({ open }) {
  return (
    <Modal open={open} center={false}>
      <ModalBody width="70vw">
        <Box pad="10px 30px">
          <h1>Edit Parent</h1>
        </Box>
        <Box pad="10px 30px">
          <Tabs padContent="35px 0 0 0" bgColor={Theme.PrimaryWhite}>
            <div
              // @ts-ignore
              label="Bio-Data"
              persist={false}
            >
              <BioData />
            </div>
            <div
              // @ts-ignore
              label="Link Children"
              persist={false}
            >
              <LinkChild />
            </div>
          </Tabs>
        </Box>
        <ModalFooter>
          <Box pad="15px 30px" align="right">
            <Button
              pale
              iconLeft={<i className="flexibull-left" />}
              color="rgba(0,0,0,0)"
              iconfontColor={Theme.PrimaryGrey}
            >
              Cancel
            </Button>
            <Button iconRight={<i className="flexibull-right" />}>Edit Profile</Button>
          </Box>
        </ModalFooter>
      </ModalBody>
    </Modal>
  );
}
