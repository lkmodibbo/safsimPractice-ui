import {
  Box,
  Button,
  Grid,
  Input,
  Notify,
  RadioButton,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import ImageUploader from 'components/ImageUploader/ImageUploader';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import { Theme } from 'config/theme';
import useCountry from 'general-hooks/useCountry';
import useGeoLocation from 'general-hooks/useGeoLocation';
import useStudentsGetNoPagination from 'general-hooks/useStudentsGetNoPagination';
import moment from 'moment';
import useStudentLatestGet from 'pages/student-management/hooks/useStudentLatestGet';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { StudentBioType } from '../../student-interfaces';

type Props = {
  countries: Record<string, unknown>[];
  form;
  fetchStates: (e: any) => Record<string, unknown>[];
  states: Record<string, unknown>[];
  lga: Record<string, unknown>[];
  fetchLga: (e: any) => Record<string, unknown>[];
  resetLga(): void;
  setView: (val: number) => void;
  view: number;
  studentBio: StudentBioType;
  saveStudentBio: (val: StudentBioType) => void;
  studentProfileData: StudentBioType;
  setFile: (file: any) => void;
  file?;
  edit: boolean;
  handleUpdatePicture: (file, image: string) => void;
  goNext: () => void;
  setProfileImage: (data: any) => void;
};

const StudentBioTab = ({
  form,
  setView,
  view,
  studentBio,
  saveStudentBio,
  studentProfileData,
  setFile,
  edit,
  handleUpdatePicture,
  goNext,
  setProfileImage,
}: Props) => {
  const photo = edit ? studentProfileData.profile_pic : studentBio.image;
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;
  const [gender, setGender] = useState<string>(studentBio.gender ? studentBio.gender : '');
  const [phone, setPhone] = useState(studentBio?.phone ? String(studentBio?.phone) : '');

  const [displayImage, setDisplayImage] = useState(photo ? photo : null);

  const [selectedDate, setSelectedDate] = useState<any>(
    studentBio?.dob ? moment(studentBio?.dob) : undefined,
  );

  const country = useCountry();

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
    initialCountry: studentBio.country || {
      label: country?.name,
      value: country,
      iso3: country?.iso3,
    },
    initialState: studentBio.state,
    initialCity: studentBio.city,
    initialLga: studentBio.lga,
  });

  let errors;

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

  const { students } = useStudentsGetNoPagination();

  const handleStudentBioNext = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!gender) {
          return Notify('Please select a gender', { status: 'error' });
        }
        if (!selectedDate) {
          return Notify("Please select Student's date of birth", { status: 'info' });
        }
        const ids = students.filter(
          (student) =>
            student.student_id === values.student_id && studentBio.student_id !== values.student_id,
        );
        if (ids.length > 0) {
          return Notify('This student id already exists', { status: 'info' });
        }
        values.gender = gender;
        values.phone = phone;
        values.profile_pic = displayImage;
        values.dob = selectedDate;
        values.country = selectedCountry;
        values.city = selectedCity;
        values.state = selectedState;
        values.lga = selectedLga;
        values.post_code = values.post_code || '';

        saveStudentBio(values);
        setView(view + 1);
        goNext?.();
      }
    });
  };

  const handleFile = (file, image: string) => {
    if (edit) {
      handleUpdatePicture(file, image);
      setProfileImage(image);
    } else {
      setFile(file);
      setDisplayImage(image);
      setProfileImage(image);
    }
  };

  const dateChange = (date) => {
    const thisDate = moment(date);
    setSelectedDate(thisDate);
  };

  const [selectedCountryCode, setSelectedCountryCode] = useState('');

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

  const { latestStudent } = useStudentLatestGet();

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

          <Box margin="10px 0">
            <ImageUploader
              mini
              onChange={(file, image) => handleFile(file, image)}
              // loading={imageLoading}
              imageName="student_photo"
              placeholder={displayImage}
              closeOnCrop
            />
          </Box>

          <Box display="flex" style={{ alignItems: 'center' }}>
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
                  {latestStudent?.student_id}
                </Text>
              </Box>
              <Text>Last STUDENT ID</Text>
            </Box>
            <Box pad="22px 0" margin="0 20px">
              <Input
                width="100%"
                placeholder="Enter Student ID"
                label="Student ID"
                required
                error={(errors = getFieldError('student_id') ? 'Student ID is required' : null)}
                {...getFieldProps('student_id', {
                  initialValue: studentBio.student_id || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0" margin="0 0 20px">
              <Text block bold uppercase size="0.9em">
                Gender <span style={{ color: Theme.PrimaryRed }}>*</span>
              </Text>
              <Spacer space={8} />
              <RadioButton
                label="Male"
                elevate="high"
                name="gender"
                onClick={() => setGender('MALE')}
                checked={gender === 'MALE' ? true : false}
              />
              <RadioButton
                label="Female"
                elevate="high"
                name="gender"
                onClick={() => setGender('FEMALE')}
                checked={gender === 'FEMALE' ? true : false}
              />
            </Box>
          </Box>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter first name"
                label="First Name"
                name="first_name"
                required
                error={(errors = getFieldError('first_name') ? 'First name is required' : null)}
                {...getFieldProps('first_name', {
                  initialValue: studentBio.first_name || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter Surname"
                label="Surname"
                name="surname"
                required
                error={(errors = getFieldError('surname') ? 'Surname is required' : null)}
                {...getFieldProps('surname', {
                  initialValue: studentBio.surname || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter Other names"
                label="Other Names"
                name="other_names"
                error={(errors = getFieldError('other_names') ? 'Other name is required' : null)}
                {...getFieldProps('other_names', {
                  initialValue: studentBio.other_names || '',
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
                maxDate={new Date()}
                required
                onChange={(date) => dateChange(date)}
              />
              <Box>
                <Text
                  style={{ fontStyle: 'italic', textTransform: 'uppercase' }}
                  color={Theme.PrimaryRed}
                >
                  {errors}
                </Text>
              </Box>
            </Box>
            <Box pad="7px 0">
              <Text
                margin=" 0 0 10 0"
                style={{ fontWeight: 'bold', fontSize: '0.9em', marginBottom: '10px' }}
              >
                COUNTRY
              </Text>
              <Select
                block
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
            {selectedCountry && (
              <>
                <Box pad="22px 0">
                  <Select
                    block
                    placeholder="Select state of origin"
                    label="State of Origin"
                    value={selectedState}
                    options={states.map((state) => {
                      return {
                        label: state.state_name,
                        value: state,
                      };
                    })}
                    onChange={(e) => handleState(e)}
                    error={(errors = getFieldError('state') ? 'State is required' : null)}
                  />
                </Box>
                {selectedCountry?.value?.country_code?.toLowerCase() === 'ng' ? (
                  <Box pad="22px 0">
                    <Select
                      block
                      placeholder="Select local government area"
                      label="Local Government Area"
                      value={selectedLga}
                      onChange={(e) => handleLga(e)}
                      options={lgas.map((item) => {
                        return {
                          label: item.lga_name,
                          value: item,
                        };
                      })}
                      error={(errors = getFieldError('lga') ? 'LGA is required' : null)}
                    />
                  </Box>
                ) : (
                  <Box pad="22px 0">
                    <Select
                      block
                      placeholder="Select City"
                      label="City"
                      value={selectedCity}
                      onChange={(e) => handleCity(e)}
                      options={cities.map((city) => {
                        return {
                          label: city.name,
                          value: city,
                        };
                      })}
                    />
                  </Box>
                )}
              </>
            )}
          </Grid>

          <Grid default="1fr 1fr 1fr 1fr">
            {' '}
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter weight"
                label="Weight"
                name="weight"
                error={(errors = getFieldError('weight') ? 'Weight is required' : null)}
                {...getFieldProps('weight', {
                  initialValue: studentBio.weight || '',
                  rules: [],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter height"
                label="Height"
                name="height"
                error={(errors = getFieldError('height') ? 'height is required' : null)}
                {...getFieldProps('height', {
                  initialValue: studentBio.height || '',
                  rules: [],
                })}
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
            {' '}
            <Box pad="22px 0">
              <PhoneNumberInput
                width="100%"
                label="Phone Number"
                value={phone}
                onValueChange={setPhone}
                setSelectedCountryCode={setSelectedCountryCode}
              />
            </Box>{' '}
            <Box pad="22px 0">
              <Input
                width="100%"
                placeholder="Enter email address"
                label="Email Address"
                type="email"
                error={(errors = getFieldError('email') ? 'enter a valid email' : null)}
                {...getFieldProps('email', {
                  initialValue: studentBio.email || '',
                  rules: [{ type: 'email' }],
                })}
              />
            </Box>
          </Grid>

          <Box>
            <Box pad="22px 0">
              <TextArea
                label="Home Address"
                width="50%"
                height="100px"
                name="home_address"
                error={(errors = getFieldError('home_address') ? 'Home Address is required' : null)}
                {...getFieldProps('home_address', {
                  initialValue: studentBio.home_address || '',
                })}
              />
            </Box>
          </Box>
        </Box>
      </Box>
      <Box pad="30px 0" align="right">
        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleStudentBioNext}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </>
  );
};

export default createForm()(StudentBioTab);
