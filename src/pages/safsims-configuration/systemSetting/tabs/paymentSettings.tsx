/* eslint-disable */
import {
  Box,
  Button,
  CardSelector,
  Checkbox,
  Grid,
  Input,
  Spacer,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import BankEmptyState from 'assets/bank-empty.svg';
import Flutterwave from 'assets/flutterwave.svg';
import Paystack from 'assets/paystack.svg';
import pesapal_logo from 'assets/pesapal_logo.png';
import stripe_logo from 'assets/stripe_logo.png';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import BankAccount from 'pages/safsims-configuration/banks';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSchoolInfoStart } from 'redux/configuration/actions';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';
import { school_id } from 'utils/constants';
import { usePesapalKeyGet, usePesapalPost } from '../hooks/usePesapal.service';
import { useSchoolInfoPut } from '../hooks/useSchoolInfo.service';

const InforBubble = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: ${(props) => props.bgColor};
  padding: 26px 22px;
  display: flex;
  justify-content: space-between;
  margin: ${(props) => props.margin};
`;

const KeyWrapper = styled.section`
  border: 2px solid #0066f5;
  border-radius: ${Theme.PrimaryRadius};
  padding: 5px;
  color: #0066f5;
  display: inline-block;
  width: 300px;
  margin-top: 20px;

  & label {
    font-size: ${Theme.Small};
    text-transform: uppercase;
    padding: 10px;
    background-color: #0066f5;
    border-radius: ${Theme.PrimaryRadius};
    color: ${Theme.PrimaryWhite};
  }
`;

const paymemtOptions = [
  // {
  //   logo: Flutterwave,
  //   name: 'FlutterWave',
  //   description: (
  //     <Text>
  //       {' '}
  //       Best option for to receive payment in <b>NGN</b> and <b>GHC</b>{' '}
  //     </Text>
  //   ),
  //   currency: ['NGN', 'GHC'],
  // },
  {
    logo: Paystack,
    name: 'Paystack',
    description: (
      <Text>
        Best option for to receive payment in <b>NGN</b> and <b>GHC</b>
      </Text>
    ),
    currency: ['NGN', 'GHC', 'KES'],
  },
  {
    logo: stripe_logo,
    name: 'Stripe',
    description: (
      <Text>
        {' '}
        Receive payment in <b>USD, AUD</b> and <b>GBP</b>
      </Text>
    ),
    currency: ['USD', 'AUD', 'GBP'],
  },
  {
    logo: pesapal_logo,
    name: 'Pesapal',
    description: (
      <Text>
        Use this option if you are in Kenya to receive payments in <b>KES</b>
      </Text>
    ),
    currency: ['KES'],
  },
];

const PaymentSettings = ({ form }) => {
  const dispatch = useDispatch();
  const [addPaymentSetting, setAddPaymentSetting] = useState(true);
  const [saveSettings, setSaveSettings] = useState(false);
  const [settingList, setSettingList] = useState(false);
  const [currency, setCurrency] = useState<
    'EUR' | 'GBP' | 'GHC' | 'KES' | 'NGN' | 'USD' | 'AUD' | 'GBP'
  >();

  const { basic_school_information_dto } = useSelector(selectSchoolInfo);
  const prev_currency = basic_school_information_dto?.currency ?? 'NGN';

  const { loadingCreate, createPesapalAction } = usePesapalPost();
  const { loadingKeys, fetchPesapalKey, pesapalKeys } = usePesapalKeyGet();

  const { loadingUpdate, updateSchool } = useSchoolInfoPut();

  const fetchSchoolConfig = (id: string) => dispatch(fetchSchoolInfoStart(id));

  // const showList = () => {
  //   setAddPaymentSetting(false);
  //   setSettingList(true);
  // };

  const {
    getFieldError,
    getFieldProps,
    validateFields,
    getFieldValue,
    resetFields,
    setFieldsValue,
  } = form;

  useEffect(() => {
    if (prev_currency === 'KES') {
      fetchPesapalKey();
    }
    setCurrency(prev_currency);
  }, [prev_currency, fetchPesapalKey]);

  const onSubmitSettings = () => {
    validateFields(async (error, values) => {
      if (!error) {
        if (currency === 'KES') {
          createPesapalAction({
            consumer_key: values?.consumer_key?.trim(),
            consumer_secret: values?.consumer_secret?.trim(),
          });
        }
        const { success } = await updateSchool({
          ...basic_school_information_dto,
          currency: currency,
        });
        if (success) {
          // setSaveSettings(true);
          fetchSchoolConfig(school_id);
        }
      }
    });
  };

  return (
    <Box margin="20px 0">
      <InforBubble bgColor="#EEDEFE" margin="0 0 20px 0">
        <Box display="flex" width="80%" style={{ alignItems: 'center' }}>
          <Box>
            <Text size={Theme.H3}>
              {' '}
              <i className="saf-receipt-edit" />{' '}
            </Text>
          </Box>
          <Box margin="0 0 0 15px">
            <Text uppercase block size={Theme.Small} style={{ fontWeight: '700' }}>
              {' '}
              Your payment settings{' '}
            </Text>
            <Spacer space={5} />
            <Text>
              Use this section to setup your important payment information based on your region and
              preference.
            </Text>
          </Box>
        </Box>
        <Box>
          {/* <Button color={Theme.PrimaryFontColor} onClick={() => setAddPaymentSetting(true)}>
            Add payment settings
          </Button> */}
        </Box>
      </InforBubble>

      <Box>
        <Box margin="50px 0 0">
          <Grid default="auto max-content" alignItems="center">
            <Box>
              <Text block size={Theme.Paragraph}>
                Location of your school / institution
              </Text>
              <Text bold uppercase size={Theme.Small}>
                {' '}
                {basic_school_information_dto?.country?.name}{' '}
              </Text>
            </Box>
            {/* <Box>
                <Button
                  round
                  pale
                  color={Theme.PrimaryFontColor}
                  fontColor={Theme.PrimaryFontColor}
                  iconLeft={<span className="saf-arrow-left" />}
                  onClick={showList}
                >
                  <Text size={Theme.Paragraph}> Back </Text>
                </Button>
              </Box> */}
          </Grid>

          {saveSettings ? (
            <Box
              margin="30px 0"
              style={{
                borderRadius: Theme.SecondaryRadius,
                border: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Box
                background={Theme.PrimaryWhite}
                pad="30px"
                style={{
                  borderRadius: `${Theme.SecondaryRadius} ${Theme.SecondaryRadius} 0 0`,
                }}
              >
                <Box
                  pad="0 0 30px 0"
                  style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Grid default="max-content auto" gap="50px">
                    <Box
                      margin="30px 0 15px"
                      pad="0 25px 0 0"
                      style={{ borderRight: `1px solid ${Theme.PrimaryBorderColor}` }}
                    >
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Currency{' '}
                      </Text>
                      <Spacer />
                      <Text> The currencies you would like to receive payments in </Text>

                      <Box margin="20px 0 0" display="flex">
                        <Text>
                          {' '}
                          <b>₦</b> NGN (Naira){' '}
                        </Text>{' '}
                        &nbsp; &nbsp; &nbsp;
                        <Text>
                          {' '}
                          <b>$</b> USD (U.S Dollar){' '}
                        </Text>
                      </Box>
                    </Box>

                    <Box margin="25px 0 15px">
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Payment Channels
                      </Text>
                      <Spacer />
                      <Text> Your preferred payment channel(s) </Text>

                      <Box margin="30px 0 0">
                        <Grid default="max-content max-content max-content" alignItems="center">
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/800px-Stripe_Logo%2C_revised_2016.svg.png"
                            height={30}
                          />
                          <img src={Flutterwave} height={20} />
                          <img src={Paystack} height={20} />
                        </Grid>
                      </Box>
                    </Box>
                  </Grid>
                </Box>

                <Box margin="25px 0 15px">
                  <Grid default="max-content max-content">
                    <Box pad="0 30px 0 0">
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Gateway API Key{' '}
                      </Text>
                      <Spacer />
                      <Text block> API key provided to you by your paymet channel </Text>

                      <Box>
                        <KeyWrapper>
                          <Grid default="auto max-content" alignItems="center">
                            <Text style={{ padding: '0 0 0 10px' }}>a1b2c33d4e5f6g7h8i9jakblc</Text>
                            <label>API KEY</label>
                          </Grid>
                        </KeyWrapper>
                      </Box>
                    </Box>

                    <Box>
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Gateway SECRET Key
                      </Text>
                      <Spacer />
                      <Text block> SECRET key provided to you by your payment channel </Text>

                      <Box>
                        <KeyWrapper>
                          <Grid default="auto max-content" alignItems="center">
                            <Text style={{ padding: '0 0 0 10px' }}>a1b2c33d4e5f6g7h8i9jakblc</Text>
                            <label>SECRET KEY</label>
                          </Grid>
                        </KeyWrapper>
                      </Box>
                    </Box>
                  </Grid>
                </Box>

                <Box
                  margin="25px 0 0"
                  pad="25px 0 30px 0"
                  style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Text bold block uppercase size={Theme.Paragraph}>
                    Applied classes
                  </Text>
                  <Spacer />
                  <Text block> Class level assign to the payment setting </Text>

                  <Box margin="15px 0">
                    <Tag
                      solid
                      spaceRight
                      fontColor={Theme.PrimaryFontColor}
                      color={Theme.PrimaryBorderColor}
                      onClose={() => alert('i was clicked')}
                      style={{ borderRadius: Theme.PrimaryRadius }}
                    >
                      <Text> Primary One </Text>
                    </Tag>
                  </Box>
                </Box>
              </Box>

              <Box
                pad="30px"
                background="#FAFAFA"
                style={{
                  borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                }}
              >
                <CustomEmptyState
                  image={BankEmptyState}
                  title="No bank found"
                  info="You haven’t created any bank detail yet, to get started 
            click the button below"
                  action={<Button color={Theme.PrimaryFontColor}> Add bank detail </Button>}
                />
              </Box>
            </Box>
          ) : (
            <Box
              background={Theme.PrimaryWhite}
              pad="30px"
              margin="30px 0"
              style={{
                borderRadius: Theme.SecondaryRadius,
                border: `1px solid ${Theme.PrimaryBorderColor}`,
              }}
            >
              <Box
                pad="0 0 30px 0"
                style={{ borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
              >
                <Text block bold size={Theme.H6}>
                  {' '}
                  Payment integration setup{' '}
                </Text>
                <Spacer space={3} />
                <Text> Fill out the necessary field which applies to you </Text>
              </Box>

              <Box margin="30px 0 15px">
                <Text bold block uppercase size={Theme.Small}>
                  Currency <Text color={Theme.PrimaryRed}>*</Text>{' '}
                </Text>
                <Spacer />
                <Text> Select the currency(s) you would like to receive payments in </Text>

                <Box margin="20px 0 0" display="flex">
                  <Checkbox
                    checked={currency === 'NGN'}
                    onClick={() => setCurrency('NGN')}
                    label="NGN (Naira)"
                  />
                  <Checkbox
                    checked={currency === 'USD'}
                    onClick={() => setCurrency('USD')}
                    label="USD (U.S Dollar)"
                  />
                  <Checkbox
                    checked={currency === 'AUD'}
                    onClick={() => setCurrency('AUD')}
                    label="AUD (Australian Dollar)"
                  />
                  <Checkbox
                    checked={currency === 'GBP'}
                    onClick={() => setCurrency('GBP')}
                    label="GBP (British Pounds)"
                  />
                  <Checkbox
                    checked={currency === 'KES'}
                    onClick={() => setCurrency('KES')}
                    label="KES (Kenya Shillings)"
                  />
                  <Checkbox
                    checked={currency === 'GHC'}
                    onClick={() => setCurrency('GHC')}
                    label="GHC (Ghana Cedis)"
                  />
                </Box>
              </Box>

              <Box margin="25px 0 15px">
                <Text bold block uppercase size={Theme.Small}>
                  Payment Channels <Text color={Theme.PrimaryRed}>*</Text>{' '}
                </Text>
                <Spacer />
                <Text> Select your preferred channel(s) </Text>

                <Box margin="30px 0 0">
                  <Grid default="1fr 1fr 1fr">
                    {paymemtOptions.map((elem, index) => {
                      if (!elem?.currency.includes(currency || '')) {
                        return null;
                      }
                      return (
                        <CardSelector
                          key={index}
                          name={elem?.name}
                          value="1"
                          view="label"
                          label={<img src={elem?.logo} />}
                          type="checkbox"
                          checked={true}
                          description={elem?.description}
                        />
                      );
                    })}
                  </Grid>
                </Box>
              </Box>

              {currency === 'KES' && (
                <Box margin="25px 0 15px">
                  <Grid default="1fr 1fr">
                    <Box>
                      <Text bold block uppercase size={Theme.Small}>
                        Gateway API Key <Text color={Theme.PrimaryRed}>*</Text>{' '}
                      </Text>
                      <Spacer />
                      <Text block>
                        {' '}
                        Use the verification API key provided to you by you selected payment channel{' '}
                      </Text>

                      <Input
                        placeholder="Enter API KEY"
                        spaceTop
                        required
                        type="text"
                        style={{ width: '100%' }}
                        error={getFieldError('consumer_key') ? 'Consumer key is required' : null}
                        {...getFieldProps('consumer_key', {
                          initialValue: pesapalKeys?.consumer_key ?? '',
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>

                    <Box>
                      <Text bold block uppercase size={Theme.Small}>
                        Gateway SECRET Key <Text color={Theme.PrimaryRed}>*</Text>{' '}
                      </Text>
                      <Spacer />
                      <Text block>
                        {' '}
                        Use the verification SECRET key provided to you by you selected payment
                        channel{' '}
                      </Text>

                      <Input
                        placeholder="Enter SECRET KEY"
                        spaceTop
                        required
                        type="text"
                        style={{ width: '100%' }}
                        error={
                          getFieldError('consumer_secret')
                            ? 'Consumer Secret key is required'
                            : null
                        }
                        {...getFieldProps('consumer_secret', {
                          initialValue: pesapalKeys?.consumer_secret ?? '',
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>
                  </Grid>
                </Box>
              )}

              {/* <Box
                  margin="25px 0 0"
                  pad="25px 0 30px 0"
                  style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Text bold block uppercase size={Theme.Small}>
                    Applied classes <Text color={Theme.PrimaryRed}>*</Text>{' '}
                  </Text>
                  <Spacer />
                  <Text block> Select the class levels this payment settings applies to </Text>
                  <Select required spaceTop width={340} placeholder="Select class" />

                  <Box margin="15px 0">
                    <Tag
                      solid
                      spaceRight
                      fontColor={Theme.PrimaryFontColor}
                      color={Theme.PrimaryBorderColor}
                      onClose={() => alert('i was clicked')}
                      style={{ borderRadius: Theme.PrimaryRadius }}
                    >
                      <Text> Primary One </Text>
                    </Tag>
                  </Box>
                </Box> */}

              <Box align="right" pad="20px">
                {/* <Button
                    pale
                    spaceRight
                    fontColor={Theme.PrimaryFontColor}
                    color={Theme.PrimaryFontColor}
                  >
                    <Text>Reset form</Text>
                  </Button> */}
                <Button
                  loading={loadingCreate && loadingUpdate}
                  disabled={loadingCreate && loadingUpdate}
                  onClick={() => onSubmitSettings()}
                >
                  <Text>Save setting</Text>
                </Button>
              </Box>
              {prev_currency === 'NGN' && currency === 'NGN' && (
                <Box style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
                  <BankAccount />
                </Box>
              )}
            </Box>
          )}
        </Box>
        {/* <>
            {!settingList ? (
              <Box
                style={{
                  borderRadius: `${Theme.PrimaryRadius}`,
                  border: `1px solid ${Theme.PrimaryBorderColor}`,
                }}
              >
                <Box
                  pad="20px"
                  background={Theme.PrimaryBackground}
                  style={{
                    borderRadius: `${Theme.PrimaryRadius} ${Theme.PrimaryRadius} 0 0`,
                  }}
                >
                  <Text color={Theme.PrimaryGrey}>
                    {' '}
                    Payment settings <b>#001</b>{' '}
                  </Text>
                </Box>
                <Box
                  pad="30px 20px"
                  background={Theme.PrimaryWhite}
                  style={{ borderRadius: `0 0${Theme.PrimaryRadius} ${Theme.PrimaryRadius}` }}
                >
                  <Grid default="1fr 1fr 1fr">
                    <Box
                      margin="25px 0 15px"
                      pad="0 20px"
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      <Text bold block uppercase size={Theme.Paragraph}>
                        API & SECRET KEY
                      </Text>
                      <Spacer />
                      <Text> Your preferred payment channel(s) </Text>
                      <Box>
                        <KeyWrapper>
                          <Grid default="auto max-content" alignItems="center">
                            <Text style={{ padding: '0 0 0 10px' }}>a1b2c33d4e5f6g7h8i9jakblc</Text>
                            <label>API KEY</label>
                          </Grid>
                        </KeyWrapper>
                      </Box>
                      <Box>
                        <KeyWrapper>
                          <Grid default="auto max-content" alignItems="center">
                            <Text style={{ padding: '0 0 0 10px' }}>a1b2c33d4e5f6g7h8i9jakblc</Text>
                            <label>SECRET KEY</label>
                          </Grid>
                        </KeyWrapper>
                      </Box>
                    </Box>
                    <Box
                      margin="25px 0 15px"
                      pad="0 20px"
                      style={{
                        borderRight: `1px solid ${Theme.PrimaryBorderColor}`,
                      }}
                    >
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Paymetn Channels
                      </Text>
                      <Spacer />
                      <Text> Your preferred payment channel(s) </Text>

                      <Box margin="30px 0 0">
                        <Grid default="max-content max-content max-content" alignItems="center">
                          <img
                            src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Stripe_Logo%2C_revised_2016.svg/800px-Stripe_Logo%2C_revised_2016.svg.png"
                            height={30}
                          />
                          <img src={Flutterwave} height={20} />
                          <img src={Paystack} height={20} />
                        </Grid>
                      </Box>
                    </Box>
                    <Box margin="25px 0 15px" pad="0 20px">
                      <Text bold block uppercase size={Theme.Paragraph}>
                        Assign Class Levels
                      </Text>
                      <Spacer />
                      <Text> Selected classes </Text>

                      <Box margin="20px 0 0">
                        <Text size={Theme.H4}>3</Text> <Text>6 class level selected</Text>{' '}
                      </Box>
                    </Box>
                  </Grid>
                </Box>
              </Box>
            ) : (
              <CustomEmptyState
                image={SetingEmptyState}
                title="Settings not found"
                info="You haven’t created any payment settings yet, to get started 
                      click the button below"
                action={
                  <Button onClick={() => setAddPaymentSetting(true)} color={Theme.PrimaryFontColor}>
                    {' '}
                    Add payment setting{' '}
                  </Button>
                }
              />
            )}
          </> */}
      </Box>
    </Box>
  );
};

export default createForm()(PaymentSettings);
