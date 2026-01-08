import {
  Box,
  Button,
  Grid,
  Notify,
  RadioButton,
  Select,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import ImageUploader from 'components/ImageUploader/ImageUploader';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import useCountry from 'general-hooks/useCountry';
import useGeoLocation from 'general-hooks/useGeoLocation';
import { IParentBio } from 'pages/parent-management/parent-interfaces';
import { ICountry, ILga, IState } from 'pages/safsims-configuration/classArmProfile/interface';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';

interface IParentBioProps {
  form;
  countries: ICountry[];
  fetchStates: (e: any) => void;
  states: IState[];
  lga: ILga[];
  fetchLga: (e: any) => void;
  resetLga: () => void;
  setView: (val: number) => void;
  view: number;
  parentBio: IParentBio;
  saveParentBio: (data: IParentBio) => void;
  setFile: (data: any) => void;
  edit: boolean;
  handleUpdatePicture: (file: any, image: any) => void;
  goNext: () => void;
  setProfileImage: (data: any) => void;
}

const ParentBio = ({
  form,
  setView,
  view,
  parentBio,
  saveParentBio,
  setFile,
  edit,
  handleUpdatePicture,
  goNext,
  setProfileImage,
}: IParentBioProps) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const [gender, setGender] = useState(parentBio?.gender ? parentBio?.gender : '');
  const [phone, setPhone] = useState(parentBio?.phone ? String(parentBio?.phone) : '');

  const [displayImage, setDisplayImage] = useState(parentBio?.image ? parentBio?.image : null);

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
    initialCountry: parentBio?.country || {
      label: country?.name,
      value: country,
      iso3: country?.iso3,
    },
    initialState: parentBio.state,
    initialCity: parentBio.city,
    initialLga: parentBio.lga,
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

  const handleParentBioNext = () => {
    validateFields((err, values) => {
      if (!err) {
        if (!gender) {
          return Notify("Please select Parent's gender", { status: 'error' });
        } else if (!phone || (phone?.length || 0) < 6) {
          return Notify('Please enter a valid phone number', { status: 'error' });
        } else if (!selectedCountry) {
          return Notify("Please select Parent's country", { status: 'error' });
        }
        values.gender = gender;
        values.phone = phone;
        values.country = selectedCountry;
        values.city = selectedCity;
        values.state = selectedState;
        values.lga = selectedLga;
        values.image = displayImage;
        saveParentBio(values);
        setView(view + 1);
        goNext();
      }
    });
  };

  const handleFile = (file, image) => {
    console.log('IMAGE VALUE: ', image);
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

  let errors;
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

          <Box margin="30px 0 0">
            <ImageUploader
              mini
              onChange={(file, image) => handleFile(file, image)}
              // loading={imageLoading}
              imageName="parent_photo"
              placeholder={displayImage}
            />
          </Box>

          <Box pad="22px 0">
            <Text block bold uppercase size="0.9em">
              Gender <span style={{ color: Theme.PrimaryRed }}>*</span>{' '}
            </Text>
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

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter first name"
                label="First Name"
                required
                error={(errors = getFieldError('first_name') ? 'First name is required' : null)}
                {...getFieldProps('first_name', {
                  initialValue: parentBio?.first_name || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter Surname"
                label="Surname"
                required
                error={(errors = getFieldError('surname') ? 'Surname is required' : null)}
                {...getFieldProps('surname', {
                  initialValue: parentBio?.surname || '',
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
                  initialValue: parentBio?.other_names || '',
                  rules: [],
                })}
              />
            </Box>
          </Grid>

          <Grid default="1fr 1fr 1fr 1fr">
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
            {selectedCountry && (
              <Grid default="57.66% 67.66% 69.66%">
                <Box pad="22px 0">
                  <PrimaryInput
                    width="100%"
                    placeholder="Enter postal code"
                    label="Postal Code"
                    {...getFieldProps('postal_code', {
                      initialValue: parentBio.postal_code || '',
                    })}
                  />
                </Box>
                <Box pad="22px 0">
                  <Select
                    block
                    placeholder="Select state of origin"
                    label="State of Origin"
                    value={selectedState}
                    options={states.map((state) => ({
                      label: state.state_name,
                      value: state,
                    }))}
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
                      options={lgas.map((item) => ({
                        label: item.lga_name,
                        value: item,
                      }))}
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
                      options={cities.map((city) => ({
                        label: city.name,
                        value: city,
                      }))}
                    />
                  </Box>
                )}
              </Grid>
            )}
          </Grid>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter occupation"
                label="Parent's Occupation"
                type="text"
                error={(errors = getFieldError('occupation') ? 'occupation is required' : null)}
                {...getFieldProps('occupation', {
                  initialValue: parentBio.occupation || '',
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
            <Box pad="22px 0">
              <PhoneNumberInput
                width="100%"
                label="Phone Number"
                value={phone}
                required
                onValueChange={setPhone}
                setSelectedCountryCode={setSelectedCountryCode}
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
                  initialValue: parentBio?.email || '',
                  rules: [{ type: 'email', required: true }],
                })}
              />
            </Box>
          </Grid>
          <Box>
            {' '}
            <Box pad="22px 0">
              <TextArea
                name="Enter home/contact address"
                label="Home Address"
                width="50%"
                height="200px"
                required
                error={(errors = getFieldError('home_address') ? 'Home Address is required' : null)}
                {...getFieldProps('home_address', {
                  initialValue: parentBio.home_address || '',
                  rules: [{ required: true }],
                })}
              />
            </Box>
          </Box>
        </Box>
      </Box>
      <Box pad="30px 0" align="right">
        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleParentBioNext}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </>
  );
};

export default createForm()(ParentBio);
