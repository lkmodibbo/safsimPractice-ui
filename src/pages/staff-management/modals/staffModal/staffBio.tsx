import {
  Box,
  Button,
  Grid,
  Notify,
  RadioButton,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import ImageUploader from 'components/ImageUploader/ImageUploader';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useCountry from 'general-hooks/useCountry';
import useGeoLocation from 'general-hooks/useGeoLocation';
import { StaffDto } from 'generated';
import moment from 'moment';
import { ICountry, ILga, IState } from 'pages/safsims-configuration/classArmProfile/interface';
import useStaffLatestGet from 'pages/staff-management/hooks/useStaffLatestGet';
import { IStaffBio } from 'pages/staff-management/staff-interfaces';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
interface IStaffBioProps {
  form;
  countries: ICountry[];
  fetchStates: (e: any) => void;
  states: IState[];
  lga: ILga[];
  fetchLga: (e: any) => void;
  resetLga: () => void;
  setView: (val: number) => void;
  view: number;
  staffBio: IStaffBio;
  saveStaffBio: (data: any) => void;
  setFile: (data: any) => void;
  setSignatureFile: (data: any) => void;
  edit: boolean;
  handleUpdatePicture: (file: any, image: any) => void;
  handleSignatureUpdate: (file: any, image: any) => void;
  editUser: StaffDto;
  currentUser: any;
  goNext: () => void;
  setProfileImage: (data: any) => void;
}

const StaffBio = ({
  form,
  setView,
  view,
  staffBio,
  saveStaffBio,
  setFile,
  setSignatureFile,
  edit,
  handleUpdatePicture,
  handleSignatureUpdate,
  editUser,
  currentUser,
  goNext,
  setProfileImage,
}: IStaffBioProps) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const [gender, setGender] = useState(staffBio?.gender ? staffBio?.gender : '');
  const [phone, setPhone] = useState(staffBio?.phone ? String(staffBio?.phone) : '');
  const [staff_type, setStaffType] = useState(staffBio?.staff_type ? staffBio?.staff_type : '');
  const [displayImage, setDisplayImage] = useState(
    staffBio?.profile_pic ? staffBio?.profile_pic : null,
  );
  const [displaySignatureImage, setDisplaySignatureImage] = useState(
    staffBio?.signature ? staffBio?.signature : null,
  );
  const isCurrentUser = currentUser?.id === editUser?.id;
  const [selectedDate, setSelectedDate] = useState<any>(
    staffBio?.dob ? moment(staffBio?.dob) : null,
  );
  const [selectedCountryCode, setSelectedCountryCode] = useState('');

  const country = useCountry();

  const { latestStaff } = useStaffLatestGet();

  const {
    countries,
    states,
    cities,
    lgas,
    selectedCountry,
    selectedCity,
    selectedState,
    selectedLga,
    setSelectedCountry,
    setSelectedState,
    setSelectedCity,
    setSelectedLga,
  } = useGeoLocation({
    initialCountry: staffBio?.country || {
      label: country?.name,
      value: country,
      iso3: country?.iso3,
    },
    initialState: staffBio.state,
    initialCity: staffBio.city,
    initialLga: staffBio.lga,
  });

  const handleCountry = (e) => {
    setSelectedCountry(e);
    setSelectedState(null);
    setSelectedCity(null);
    setSelectedLga(null);
  };

  const handleState = (e) => {
    setSelectedState(e);
    setSelectedCity(null);
    setSelectedLga(null);
  };

  const handleCity = (e) => {
    setSelectedCity(e);
  };

  const handleLga = (e) => {
    setSelectedLga(e);
  };

  const handleStaffBioNext = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!gender) {
          return Notify('Please select a gender', { status: 'error' });
        } else if (!staff_type) {
          return Notify('Please select a staff type', { status: 'error' });
        } else if (!phone || (phone?.length || 0) < 6) {
          return Notify('Please enter a valid phone number', { status: 'error' });
        } else if (!selectedCountry) {
          return Notify("Please select staff's country", { status: 'error' });
        }
        values.gender = gender;
        values.staff_type = staff_type;
        values.dob = selectedDate;
        values.phone = phone;
        values.country = selectedCountry;
        values.city = selectedCity;
        values.state = selectedState;
        values.lga = selectedLga;
        saveStaffBio(values);
        setView(view + 1);
        goNext?.();
      }
    });
  };

  const handleFile = (file, image) => {
    if (edit) {
      handleUpdatePicture(file, image);
      setDisplayImage(image);
      setProfileImage(image);
    } else {
      setFile(file);
      setDisplayImage(image);
      setProfileImage(image);
    }
  };

  const handleSignatureFile = (file, image) => {
    if (edit) {
      handleSignatureUpdate(file, image);
      setDisplaySignatureImage(image);
    } else {
      setSignatureFile(file);
      setDisplaySignatureImage(image);
    }
  };

  const preventKeyboardInput = (e) => {
    e.preventDefault();
  };

  const dateChange = (date) => {
    const thisDate = moment(date);
    setSelectedDate(thisDate);
  };

  let errors;

  const selectedCountryObject = countries?.find(
    (country) => country.country_code === selectedCountryCode?.toLowerCase(),
  );

  useEffect(() => {
    if (selectedCountryObject) {
      setSelectedCountry({
        label: selectedCountryObject?.name as string,
        value: selectedCountryObject,
        iso3: selectedCountryObject?.iso3?.toLowerCase(),
      });
    }
  }, [selectedCountryObject, setSelectedCountry]);

  return (
    <>
      <Box style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, borderRadius: '10px' }}>
        <Box pad="20px 30px">
          <Box display="flex">
            <Box
              style={{
                padding: '2px',
                marginRight: '10px',
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: '5px',
              }}
            >
              <Text size="25px" color={Theme.PrimaryGrey}>
                <i
                  className="saf-personalcard"
                  style={{
                    backgroundColor: Theme.PrimaryFade,
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: '5px',
                  }}
                />
              </Text>
            </Box>
            <Box>
              <Box style={{ marginBottom: '5px' }}>
                <Text bold block>
                  Personal Information
                </Text>
              </Box>
              <Box>
                <Text color={Theme.PrimaryGrey}>Basic Information</Text>
              </Box>
            </Box>
          </Box>

          <Box margin="30px 0" style={{ display: 'flex' }}>
            <Box margin="0 30px 0 0" width="30%">
              <Text>Profile Picture</Text>
              <Spacer space={5} />
              <ImageUploader
                mini
                onChange={(file, image) => handleFile(file, image)}
                // loading={imageLoading}
                imageName="staff_photo"
                placeholder={displayImage}
              />
            </Box>
            <Box width="30%">
              <Text>Signature</Text>
              <Spacer space={5} />
              <ImageUploader
                mini
                onChange={(file, image) => handleSignatureFile(file, image)}
                // loading={imageLoading}
                imageName="staff_signature"
                placeholder={displaySignatureImage}
              />
            </Box>
          </Box>

          <Box display="flex" style={{ alignItems: 'center' }} margin="0 0 20px">
            <Box
              style={{
                backgroundColor: Theme.PrimaryBackground,
                padding: '10px',
                borderRadius: '5px',
                width: '200px',
                marginBottom: '10px',
                // height: '200px',
              }}
            >
              <Box margin="0 0 10px 0">
                <Text bold block>
                  {latestStaff?.staff_id}
                </Text>
              </Box>
              <Text>Last STAFF ID</Text>
            </Box>

            <Box pad="52px 0" margin="0 20px">
              <PrimaryInput
                width="100%"
                placeholder="Enter Staff ID"
                label="Staff ID"
                required
                disabled={edit}
                error={(errors = getFieldError('staff_id') ? 'Staff ID is required' : null)}
                {...getFieldProps('staff_id', {
                  initialValue: staffBio?.staff_id || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0" margin="0 20px 20px 0">
              <Box margin="0 0 5px 0">
                <Text block bold uppercase size="0.9em">
                  Gender <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
                </Text>
              </Box>
              <RadioButton
                onClick={() => setGender('MALE')}
                checked={gender === 'MALE' ? true : false}
                label="Male"
                elevate="high"
                name="gender"
              />
              <RadioButton
                onClick={() => setGender('FEMALE')}
                checked={gender === 'FEMALE' ? true : false}
                label="Female"
                elevate="high"
                name="gender"
              />
            </Box>
            <Box pad="22px 0" margin="0 0 20px 0">
              <Box margin="0 0 5px 0">
                <Text block bold uppercase size="0.9em">
                  Staff Type <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
                </Text>
              </Box>
              <RadioButton
                onClick={() => setStaffType('ACADEMIC')}
                checked={staff_type === 'ACADEMIC' ? true : false}
                label="Academic"
                elevate="high"
                name="staff type"
              />
              <RadioButton
                onClick={() => setStaffType('NON_ACADEMIC')}
                checked={staff_type === 'NON_ACADEMIC' ? true : false}
                label="Non-academic"
                elevate="high"
                name="staff type"
              />
            </Box>
          </Box>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter first name"
                label="First Name"
                required
                error={(errors = getFieldError('first_name') ? 'First name is required' : null)}
                {...getFieldProps('first_name', {
                  initialValue: staffBio.first_name || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0" margin="0 20px">
              <PrimaryInput
                width="100%"
                placeholder="Enter Surname"
                label="Surname"
                required
                error={(errors = getFieldError('surname') ? 'Surname is required' : null)}
                {...getFieldProps('surname', {
                  initialValue: staffBio.surname || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter Other name"
                label="Other Name"
                error={(errors = getFieldError('other_names') ? 'Othername is required' : null)}
                {...getFieldProps('other_names', {
                  initialValue: staffBio.other_names || '',
                  rules: [],
                })}
              />
            </Box>
          </Grid>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box>
              <DatePicker
                width="100%"
                label="Date of Birth"
                value={selectedDate}
                onChange={(date) => dateChange(date)}
                maxDate={new Date()}
              />
            </Box>
            <Box pad="22px 0" margin="0 20px">
              <Select
                block
                placeholder="Select marital status"
                label="Marital Status"
                options={[
                  { label: 'Single', value: 'SINGLE' },
                  { label: 'Married', value: 'MARRIED' },
                ]}
                error={
                  (errors = getFieldError('marital_status') ? 'Marital Status is required' : null)
                }
                {...getFieldProps('marital_status', {
                  initialValue: staffBio.marital_status || '',
                  rules: [{ required: false }],
                })}
              />
            </Box>
            <Box pad="7px 0">
              <Text
                margin=" 0 0 10 0"
                style={{ fontWeight: 'bold', fontSize: '0.9em', marginBottom: '10px' }}
              >
                COUNTRY
                <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <Select
                block
                required
                placeholder="Select country"
                value={selectedCountry}
                onChange={(e) => handleCountry(e)}
                options={countries.map((country) => {
                  return {
                    label: country.name,
                    value: country,
                    iso3: country.iso3,
                  };
                })}
                error={(errors = getFieldError('country') ? 'Country is required' : null)}
              />
            </Box>
          </Grid>
        </Box>

        <Box pad="20px 30px" style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
          <Box display="flex" margin="0 0 20px">
            <Box
              style={{
                padding: '2px',
                marginRight: '10px',
                border: `1px solid ${Theme.PrimaryBorderColor}`,
                borderRadius: '5px',
              }}
            >
              <Text size="25px" color={Theme.PrimaryGrey}>
                <i
                  className="saf-row-vertical"
                  style={{
                    backgroundColor: Theme.PrimaryFade,
                    border: `1px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: '5px',
                  }}
                />
              </Text>
            </Box>
            <Box>
              <Box style={{ marginBottom: '5px' }}>
                <Text bold block>
                  Contact Information
                </Text>
              </Box>
              <Box>
                <Text color={Theme.PrimaryGrey}>Phone, email and home contact information</Text>
              </Box>
            </Box>
          </Box>
          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PhoneNumberInput
                width="100%"
                label="Phone Number"
                value={phone}
                setSelectedCountryCode={setSelectedCountryCode}
                required
                onValueChange={setPhone}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                type="email"
                placeholder="Enter email address"
                label="Email Address"
                required
                disabled={edit}
                error={(errors = getFieldError('email') ? 'Email is required' : null)}
                {...getFieldProps('email', {
                  initialValue: staffBio.email || '',
                  rules: [{ type: 'email', required: true }],
                })}
              />
            </Box>
          </Grid>
          <Box>
            <Box pad="22px 0">
              <TextArea
                name="Enter home/contact address"
                label="Home Address"
                width="50%"
                height="100px"
                {...getFieldProps('home_address', {
                  initialValue: staffBio.home_address || '',
                })}
              />
            </Box>
          </Box>
        </Box>
      </Box>
      <Box pad="30px 0" align="right">
        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleStaffBioNext}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </>
  );
};

export default createForm()(StaffBio);
