import { Box, Button, Grid, Text, TextArea } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { Theme } from 'config/theme';
import { IOtherInfo } from 'pages/staff-management/staff-interfaces';
import { createForm } from 'rc-form';
import { onlyNumbers } from 'utils/utils';

interface IOtherInformation {
  form;
  setView: (val: number) => void;
  view: number;
  saveOtherInfo: (data: any) => void;
  otherInfo: IOtherInfo;
  goNext: () => void;
  goPrevious: () => void;
}

const OtherInformation = ({
  form,
  setView,
  view,
  saveOtherInfo,
  otherInfo,
  goNext,
  goPrevious,
}: IOtherInformation) => {
  const { getFieldProps, getFieldError, validateFields } = form;

  const handleOtherInfoNext = () => {
    validateFields((err, values) => {
      if (!err) {
        saveOtherInfo(values);
        setView(view + 1);
        goNext?.();
      }
    });
  };
  let errors;
  return (
    <>
      <Box style={{ border: `1px solid ${Theme.PrimaryBorderColor}`, borderRadius: '10px' }}>
        <Box pad="20px 30px">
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
                  Next of Kin Information
                </Text>
              </Box>
              <Box>
                <Text color={Theme.PrimaryGrey}>
                  Fill in the fields below to provide your next of kin information.
                </Text>
              </Box>
            </Box>
          </Box>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter next of kin first name"
                label="Next of Kin First Name"
                error={
                  (errors = getFieldError('nok_first_name')
                    ? 'Next of Kin First Name is required'
                    : null)
                }
                {...getFieldProps('nok_first_name', {
                  initialValue: otherInfo?.nok_first_name || '',
                  rules: [{ required: false }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter next of kin surname"
                label="Next of Kin Surname"
                error={
                  (errors = getFieldError('nok_surname') ? 'Next of Kin Surname is required' : null)
                }
                {...getFieldProps('nok_surname', {
                  initialValue: otherInfo?.nok_surname || '',
                  rules: [{ required: false }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter next of kin other name"
                label="Next of Kin Other Name"
                error={
                  (errors = getFieldError('nok_other_name')
                    ? 'Next of Kin Other Name is required'
                    : null)
                }
                {...getFieldProps('nok_other_name', {
                  initialValue: otherInfo?.nok_other_name || '',
                  rules: [{ required: false }],
                })}
              />
            </Box>
          </Grid>

          <Grid default="1fr 1fr 1fr 1fr">
            <Box pad="22px 0">
              <PrimaryInput
                width="100%"
                placeholder="Enter next of kin relationship"
                label="Next of Kin Relationship"
                error={
                  (errors = getFieldError('nok_relationship')
                    ? 'Next of Kin Relationship is required'
                    : null)
                }
                {...getFieldProps('nok_relationship', {
                  initialValue: otherInfo?.nok_relationship || '',
                  rules: [{ required: false }],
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
              <PrimaryInput
                type="number"
                onKeyUp={(e) => onlyNumbers(e)}
                width="100%"
                placeholder="Enter next of kin phone number"
                label="Next of Kin Phone Number"
                error={
                  (errors = getFieldError('nok_phone')
                    ? 'Next of Kin Phone Number is required'
                    : null)
                }
                {...getFieldProps('nok_phone', {
                  initialValue: otherInfo?.nok_phone || '',
                  rules: [{ required: false }],
                })}
              />
            </Box>
            <Box pad="22px 0">
              <PrimaryInput
                type="email"
                width="100%"
                placeholder="Enter next of kin email address"
                label="Next of Kin Email Address"
                error={
                  (errors = getFieldError('nok_email')
                    ? 'Next of Kin Email Address is required'
                    : null)
                }
                {...getFieldProps('nok_email', {
                  initialValue: otherInfo?.nok_email || '',
                  rules: [{ type: 'email', required: false }],
                })}
              />
            </Box>
          </Grid>
          <Box pad="22px 0">
            <TextArea
              name="Enter next of kin address"
              label="Next of Kin Address"
              width="50%"
              height="100px"
              error={
                (errors = getFieldError('nok_address') ? 'Next of Kin Address is required' : null)
              }
              {...getFieldProps('nok_address', {
                initialValue: otherInfo?.nok_address || '',
                rules: [{ required: false }],
              })}
            />
          </Box>
        </Box>
      </Box>

      <Box pad="30px 0" align="right">
        <Button
          pale
          color="rgba(0,0,0,0)"
          fontColor="#777"
          iconLeft={<i className="flexibull-angle-left" />}
          spaceRight
          onClick={() => goPrevious?.()}
          height={48}
          width={120}
          // disabled={elem.props.disable || index === 0}
        >
          Previous
        </Button>

        <Button
          iconRight={<i className="flexibull-angle-right" />}
          onClick={handleOtherInfoNext}
          height={48}
          width={120}
        >
          Next
        </Button>
      </Box>
    </>
  );
};

export default createForm()(OtherInformation);
