import { Box, Button, Grid, Select, Text, TextArea } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { DatePicker } from 'components/datepicker/CustomDatepicker';
import moment from 'moment';
import { createForm } from 'rc-form';
import { onlyNumbers } from 'utils/utils';

const UserBio = ({
  form,
  countries,
  fetchStates,
  states,
  lga,
  fetchLga,
  resetLga,
  setView,
  view,
  userBio,
  saveUserBio,
}) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const handleState = (e) => {
    if (e.value) {
      if (getFieldValue('state').value) {
        setFieldsValue({ state: { label: '', value: '' } });
      }
      if (getFieldValue('lga').value) {
        setFieldsValue({ lga: { label: '', value: '' } });
      }
      resetLga();
      fetchStates(e);
    }
  };

  const handleLga = (e) => {
    if (e.value) {
      if (getFieldValue('lga').value) {
        setFieldsValue({ lga: { label: '', value: '' } });
      }
      fetchLga(e);
    }
  };

  const handleUserBioNext = () => {
    validateFields((err, values) => {
      if (!err) {
        saveUserBio(values);
        setView(view + 1);
      }
    });
  };

  let errors;
  return (
    <Box pad="17px 30px">
      <Box align="center" margin="0 0 40px 0">
        <Text size="25px">Bio Data</Text>
      </Box>
      <Box>
        <Grid default="80% 20%">
          <Box>
            <Grid default="49% 49%">
              <Box pad="22px 0">
                <PrimaryInput
                  width="100%"
                  placeholder="Enter first name"
                  label="First Name"
                  required
                  error={(errors = getFieldError('first_name') ? 'First name is required' : null)}
                  {...getFieldProps('first_name', {
                    initialValue: userBio.first_name || '',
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
                    initialValue: userBio.surname || '',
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
                    initialValue: userBio.other_names || '',
                    rules: [],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <PrimaryInput
                  width="100%"
                  type="email"
                  placeholder="Enter email address"
                  label="Email Address"
                  required
                  disabled
                  error={(errors = getFieldError('email') ? 'Email is required' : null)}
                  {...getFieldProps('email', {
                    initialValue: userBio.email || '',
                    rules: [{ type: 'email', required: true }],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <PrimaryInput
                  width="100%"
                  type="number"
                  onKeyUp={(e) => onlyNumbers(e)}
                  placeholder="Enter phone number"
                  label="Phone Number"
                  required
                  error={(errors = getFieldError('phone') ? 'Phone is required' : null)}
                  {...getFieldProps('phone', {
                    initialValue: userBio.phone || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box>
                <DatePicker
                  width="100%"
                  label="Date of Birth"
                  required
                  error={(errors = getFieldError('dob') ? 'Date of Birth is required' : null)}
                  {...getFieldProps('dob', {
                    initialValue: moment(userBio?.dob) || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <Select
                  block
                  placeholder="Select marital status"
                  label="Marital Status"
                  required
                  options={[
                    { label: 'Single', value: 'SINGLE' },
                    { label: 'Married', value: 'MARRIED' },
                  ]}
                  error={
                    (errors = getFieldError('marital_status') ? 'Marital Status is required' : null)
                  }
                  {...getFieldProps('marital_status', {
                    initialValue: userBio.marital_status || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <Select
                  block
                  required
                  placeholder="Select country"
                  label="Country"
                  options={countries.map((country) => {
                    return {
                      label: country.name,
                      value: country.country_code,
                      iso3: country.iso3,
                    };
                  })}
                  error={(errors = getFieldError('country') ? 'Country is required' : null)}
                  {...getFieldProps('country', {
                    initialValue: userBio.country || '',
                    onChange: (e) => handleState(e),
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <Select
                  block
                  placeholder="Select state of origin"
                  label="State of Origin"
                  options={states.map((state) => {
                    return {
                      label: state?.state_name,
                      value: state?.state_pk?.state_id,
                    };
                  })}
                  error={(errors = getFieldError('state') ? 'State is required' : null)}
                  {...getFieldProps('state', {
                    initialValue: userBio.state || '',
                    onChange: (e) => handleLga(e),
                    rules: [{ required: false }],
                  })}
                />
              </Box>
              <Box pad="22px 0">
                <Select
                  block
                  placeholder="Select local government area"
                  label="Local Government Area"
                  options={lga.map((item) => {
                    return {
                      label: item.lga_name,
                      value: item.lga_name,
                    };
                  })}
                  error={(errors = getFieldError('lga') ? 'LGA is required' : null)}
                  {...getFieldProps('lga', {
                    initialValue: userBio.lga || '',
                    rules: [{ required: false }],
                  })}
                />
              </Box>
            </Grid>
            <Grid default="100%">
              <Box pad="22px 0">
                <TextArea
                  name="Enter home/contact address"
                  label="Home Address"
                  width="100%"
                  height="200px"
                  required
                  error={
                    (errors = getFieldError('home_address') ? 'Home Address is required' : null)
                  }
                  {...getFieldProps('home_address', {
                    initialValue: userBio.home_address || '',
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            </Grid>
            <Box pad="30px 0" align="right">
              <Button
                iconRight={<i className="flexibull-angle-right" />}
                onClick={handleUserBioNext}
                height={48}
                width={120}
              >
                Next
              </Button>
            </Box>
          </Box>
        </Grid>
      </Box>
    </Box>
  );
};

export default createForm()(UserBio);
