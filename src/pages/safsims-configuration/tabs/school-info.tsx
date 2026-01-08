import {
  Avatar,
  Box,
  Button,
  Grid,
  Loader,
  Notify,
  Select,
  Spacer,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { useOnboarding } from 'components/onboarding/hooks/useOnboarding';
import { SectionCard } from 'components/sectionCard';
import { Theme } from 'config/theme';
import useGeoLocation from 'general-hooks/useGeoLocation';
import { createForm } from 'rc-form';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { connect, useSelector } from 'react-redux';
import { fetchSchoolInfoStart, manageSchoolInfoStart } from 'redux/configuration/actions';
import {
  selectButtonLoading,
  selectCurrentSession,
  selectCurrentTermDTO,
  selectSchoolId,
  selectSchoolInfo,
} from 'redux/configuration/selector';
import { fetchCountriesStart, fetchStatesStart } from 'redux/global-store/actions';
import { selectCountries, selectStates } from 'redux/global-store/selectors';
import { selectCurrentUser } from 'redux/users/selectors';
import { createStructuredSelector } from 'reselect';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { nameOrder } from 'utils/utils';
import useLogoUpload from './hooks/useLogoUpload';
import useSignatureUpload from './hooks/useSignatureUpload';

import Drag from 'assets/drag.svg';
import Pointer from 'assets/pointer.svg';
import { MyCropper } from 'components/ImageUploader/cropper';
import PhoneNumberInput from 'components/Input/PhoneInput';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import { FlexiColor } from 'components/colorpicker';
import JoyrideComponent from 'components/onboarding/joyride';
import useNameOrderGet from 'general-hooks/useNameOrderGet';
import {
  CreateCumulativePercentageRequest,
  TermDto,
  UpdateParentResultViewConfigRequest,
} from 'generated';
import useResultViewConfig from 'pages/parents/results/hooks/useResultViewConfig';
import { setNameOrderConfig } from 'utils/nameOrderConfig';
import { SelectOptionType } from 'utils/types';
import { NameOrderConfigContainer } from '../styles';
import useNameOrderConfigPut from './hooks/useNameOrderConfigPut';
import useTermlyScoreConfig from './hooks/useTermlyScoreConfig';

const colors = [
  '#F47373',
  '#697689',
  '#37D67A',
  '#2CCCE4',
  '#555555',
  '#ff8a65',
  '#ba68c8',
  '#6b48ff',
  '#FA0026',
  '#42361E',
  '#2b9464',
  '#33363b',
  '#0072BB',
  '#ef5285',
  '#003a44',
  '#06565b',
  '#86269b',
  '#cc0063',
  '#4C6085',
  '#f9a11b',
  '#fdc23e',
  '#0066f5',
];

export const TermlyScoreConfig = ({
  groupedTermsBySessions,
}: {
  groupedTermsBySessions: Record<string, TermDto[]>;
}) => {
  const [editMode, setEditMode] = useState(false);

  const currentSession = useSelector(selectCurrentSession);
  const [termValue, setTermValue] = useState({
    First: 30,
    Second: 30,
    Third: 40,
  });

  const {
    loadingFetch,
    loadingSave,
    fetchTermlyScoreConfig,
    scoreConfig,
    putTermlyScoreConfig,
    postTermlyScoreConfig,
  } = useTermlyScoreConfig();

  const handleTermValue = (e, key) => {
    e?.stopPropagation();

    const newValue = { ...termValue };
    newValue[key] = e?.target?.value ?? 0;

    setTermValue(() => ({ ...newValue }));
  };

  const onFetchTermlyScoreConfig = useCallback(
    async (sessionId: string) => {
      const { success, response } = await fetchTermlyScoreConfig({ sessionId });
      if (success && response?.id) {
        setTermValue({
          First: response?.first_term_percentage ?? 0,
          Second: response?.second_term_percentage ?? 0,
          Third: response?.third_term_percentage ?? 0,
        });
      }
    },
    [fetchTermlyScoreConfig],
  );

  useEffect(() => {
    if (currentSession) {
      onFetchTermlyScoreConfig(currentSession);
    }
  }, [onFetchTermlyScoreConfig, currentSession]);

  const onSubmit = async () => {
    const total = Number(termValue?.First) + Number(termValue?.Second) + Number(termValue?.Third);

    if (total !== 100) {
      Notify('The sum of the term percentages must be exactly 100.', { status: 'info' });
      return;
    }

    const payload: CreateCumulativePercentageRequest = {
      session_id: currentSession as string,
      first_term_percentage: termValue?.First,
      second_term_percentage: termValue?.Second,
      third_term_percentage: termValue?.Third,
    };

    if (scoreConfig?.id) {
      const editPayload = {
        request: payload,
        id: scoreConfig?.id,
      };
      const editAction = await putTermlyScoreConfig(editPayload);
      if (editAction?.success) {
      }
    } else {
      const createAction = await postTermlyScoreConfig(payload);
      if (createAction?.success) {
        setEditMode(false);
      }
    }
  };

  return (
    <Box pad="20px 10px" style={{ borderTop: `0.5px dashed ${Theme.PrimaryBorderColor}` }}>
      <Text block size={Theme.H6}>
        Termly score percentage{' '}
        {!editMode && (
          <Text
            color={Theme.PrimaryColor}
            style={{ cursor: 'pointer' }}
            onClick={() => setEditMode(true)}
            size="12px"
          >
            <i className="saf-edit-2" /> Edit
          </Text>
        )}
      </Text>
      <Text block style={{ padding: '5px 0' }}>
        Enter the score weight in percentage that each term will carry
      </Text>

      {loadingFetch ? (
        <Box pad="20px 0">
          <Loader section />
        </Box>
      ) : (
        <Box pad="10px 0" display="flex" style={{ gap: '10px' }}>
          <Box className="pointer">
            <img src={Pointer} />
          </Box>

          {Object.entries(termValue).map(([key, value], index) => {
            return (
              <Box
                display="flex"
                style={{
                  background: '#FAFAFA',
                  borderRadius: Theme.SecondaryRadius,
                  border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                  marginTop: '8px',
                }}
                key={index}
              >
                <Box
                  pad="5px 8px"
                  style={{ borderRight: `0.5px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Text>{key} Term</Text>
                </Box>
                <Box
                  pad="5px 8px"
                  style={{ borderRight: `0.5px solid ${Theme.PrimaryBorderColor}` }}
                >
                  <Text>
                    <input
                      className={'no-spinner'}
                      type="number"
                      value={value}
                      onChange={(e) => handleTermValue(e, key)}
                      disabled={!editMode}
                      style={{
                        border: 0,
                        width: '40px',
                        background: 'transparent',
                        outline: 'none',
                      }}
                    />
                  </Text>
                </Box>
                <Box pad="5px 8px">
                  <Text>%</Text>
                </Box>
              </Box>
            );
          })}

          {editMode && (
            <>
              <Button progress={loadingSave} onClick={() => onSubmit()}>
                Save Changes
              </Button>
              <Button
                clear
                onClick={() => setEditMode(false)}
                color="#FFF"
                fontColor={Theme.PrimaryFontColor}
              >
                Cancel
              </Button>
            </>
          )}
        </Box>
      )}
    </Box>
  );
};

const resultViewOption = [
  { label: 'Class Arm', value: 'CLASS_ARM' },
  { label: 'Class Level', value: 'CLASS_LEVEL' },
  { label: 'Class Arm & Level', value: 'CLASS_ARM_AND_CLASS_LEVEL' },
];

export const ParentResultViewConfig = ({
  groupedTermsBySessions,
}: {
  groupedTermsBySessions: Record<string, TermDto[]>;
}) => {
  const [editMode, setEditMode] = useState(false);

  const currentTerm = useSelector(selectCurrentTermDTO);
  const currentSession = useSelector(selectCurrentSession);

  const [selectedTerm, setSelectedTerm] = useState<SelectOptionType>({
    label: currentTerm?.school_term_definition?.name,
    value: currentTerm?.term_id,
  });

  const termOptions = useMemo(() => {
    if (currentSession) {
      return groupedTermsBySessions[currentSession]?.map((item) => ({
        label: item?.school_term_definition?.name,
        value: item?.term_id,
        extra: item,
      }));
    } else {
      return [];
    }
  }, [groupedTermsBySessions, currentSession]);

  const [currentView, setCurrentView] = useState<
    'CLASS_ARM' | 'CLASS_LEVEL' | 'CLASS_ARM_AND_CLASS_LEVEL'
  >('CLASS_ARM');

  const { loadingFetch, loadingSave, putResultViewConfig, fetchResultViewConfig } =
    useResultViewConfig();

  const onFetchResultConfig = useCallback(
    async (termId: string) => {
      const { success, response } = await fetchResultViewConfig({ termId });
      if (success && response?.type) {
        setCurrentView(response?.type);
      }
    },
    [fetchResultViewConfig],
  );

  useEffect(() => {
    onFetchResultConfig(currentTerm?.term_id);
  }, [onFetchResultConfig, currentTerm?.term_id]);

  const onSubmit = async () => {
    const payload: UpdateParentResultViewConfigRequest = {
      term_id: selectedTerm?.value,
      type: currentView,
    };

    const { success } = await putResultViewConfig(payload);
    if (success) {
      setEditMode(false);
    }
  };

  return (
    <Box pad="10px" style={{ borderTop: `0.5px dashed ${Theme.PrimaryBorderColor}` }}>
      <Text block size={Theme.H6}>
        Parent Result View{' '}
        {!editMode && (
          <Text
            color={Theme.PrimaryColor}
            style={{ cursor: 'pointer' }}
            onClick={() => setEditMode(true)}
            size="12px"
          >
            <i className="saf-edit-2" /> Edit
          </Text>
        )}
      </Text>
      <Text block style={{ padding: '5px 0' }}>
        Set the type of result that can be viewed by the parent.
      </Text>
      {loadingFetch ? (
        <Box pad="20px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="20px 0 10px 0" display="flex" style={{ gap: '10px', alignItems: 'center' }}>
          <Text>Parent result View: </Text>
          {editMode && (
            <>
              <Select
                label="Term"
                options={termOptions}
                value={selectedTerm}
                onChange={(value) => setSelectedTerm(value)}
              />
            </>
          )}
          <Select
            options={resultViewOption}
            value={resultViewOption?.find((item) => item?.value === currentView)}
            onChange={(item) => setCurrentView(item?.value)}
            disable={!editMode}
          />

          {editMode && (
            <>
              <Button progress={loadingSave} onClick={() => onSubmit()}>
                Save Changes
              </Button>
              <Button
                clear
                onClick={() => setEditMode(false)}
                color="#FFF"
                fontColor={Theme.PrimaryFontColor}
              >
                Cancel
              </Button>
            </>
          )}
        </Box>
      )}
    </Box>
  );
};

export const NameOrderConfig = () => {
  const [nameOrderConfigList, setNameOrderConfigList] = useState<
    { order: string; order_name: string; order_title: string }[]
  >([]);

  const { loadingNameOrderConfig, nameOrderConfiguration, fetchNameOrder } = useNameOrderGet();
  const { loadingUpdateNameOrderConfig, updateNameOrderConfig } = useNameOrderConfigPut();

  useEffect(() => {
    fetchNameOrder();
  }, [fetchNameOrder]);

  useEffect(() => {
    if (nameOrderConfiguration) {
      delete nameOrderConfiguration.id;
      const nameOrderConfigArray = Object.entries(nameOrderConfiguration)
        .map(([key, value]) => ({
          order: parseInt(value as string).toString(),
          order_name: key.replace('_order', ''),
          order_title: key.replace('_order', '').split('_').join(' '),
        }))
        .sort((a, b) => parseInt(a.order) - parseInt(b.order));

      setNameOrderConfigList(nameOrderConfigArray);
    }
  }, [nameOrderConfiguration]);

  const handleOnDragEnd = async (result) => {
    if (!result.destination) return;

    const reorderedItems = Array.from(nameOrderConfigList);
    const [movedItem] = reorderedItems.splice(result.source.index, 1);
    reorderedItems.splice(result.destination.index, 0, movedItem);

    const updatedNameOrderConfig = reorderedItems.map((item, index) => ({
      ...item,
      order: (index + 1).toString(),
    }));

    setNameOrderConfigList(updatedNameOrderConfig);

    const payload = updatedNameOrderConfig.reduce((acc, item) => {
      acc[`${item.order_name}_order`] = parseInt(item.order);
      return acc;
    }, {});

    const update = await updateNameOrderConfig({ payload });
    setNameOrderConfig({ config: update?.response });
  };

  return (
    <Box>
      {loadingNameOrderConfig || loadingUpdateNameOrderConfig ? (
        <Box pad="20px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <Box pad="15px 0" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Text size={Theme.H6}>Naming display order</Text>
          <Text>Re-arrange the name labels in the format you would like names to follow</Text>
          <Box pad="15px 0">
            <DragDropContext onDragEnd={handleOnDragEnd}>
              <Droppable droppableId="droppable">
                {(provided) => (
                  <NameOrderConfigContainer {...provided.droppableProps} ref={provided.innerRef}>
                    <Box className="pointer">
                      <img src={Pointer} />
                    </Box>
                    <Box className="drag_container">
                      {nameOrderConfigList.map((item, index) => (
                        <Draggable key={item.order} draggableId={item.order} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="drag_item"
                            >
                              <img src={Drag} />
                              <Text size={Theme.Paragraph}>
                                {item.order_title
                                  .split(' ')
                                  .map(
                                    (item) =>
                                      item.charAt(0).toUpperCase() + item.slice(1).toLowerCase(),
                                  )
                                  .join(' ')}
                              </Text>
                            </div>
                          )}
                        </Draggable>
                      ))}
                    </Box>
                    {provided.placeholder}
                  </NameOrderConfigContainer>
                )}
              </Droppable>
            </DragDropContext>
          </Box>
        </Box>
      )}
    </Box>
  );
};

const steps = [
  {
    target: '.first_step',
    content: 'Update your basic school information here',
    disableBeacon: true,
  },
  {
    target: '.second_step',
    content: 'Change your school logo and color here',
    disableBeacon: true,
  },
  {
    target: '.third_step',
    content: 'Update your school contact here',
    isableBeacon: true,
  },
  {
    target: '.fourth_step',
    content: 'Update your technical support contact here',
    disableBeacon: true,
  },
  {
    target: '.fifth_step',
    content: 'Click this button to save your changes',
    placement: 'top',
    disableBeacon: true,
  },
];

const SchoolInformation = ({
  buttonLoading,
  schoolConfig,
  form,
  schoolInfo,
  schoolId,
  fetchSchoolConfig,
  currentUser,
}) => {
  const photo = schoolInfo?.basic_school_information_dto?.logo;
  const signature = schoolInfo?.basic_school_information_dto?.principal_signature;
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;
  const [file, setFile] = useState(null);
  const [isDirty, setIsDirty] = useState(true);
  const [color, setColor] = useState('');
  const [editLogo, setEditLogo] = useState(false);
  const [editSignature, setEditSignature] = useState(false);

  const [phone, setPhone] = useState(
    schoolInfo?.basic_school_information_dto?.phone_number
      ? String(schoolInfo?.basic_school_information_dto?.phone_number)
      : '',
  );
  const [support_phone, setSupportPhone] = useState(
    schoolInfo?.basic_school_information_dto?.support_phone_number
      ? String(schoolInfo?.basic_school_information_dto?.support_phone_number)
      : '',
  );

  const country = schoolInfo?.basic_school_information_dto.country
    ? schoolInfo?.basic_school_information_dto?.country
    : undefined;

  const state = schoolInfo?.basic_school_information_dto.state
    ? schoolInfo?.basic_school_information_dto?.state
    : undefined;

  const schoolID = schoolInfo?.basic_school_information_dto.school_id;
  const currency = schoolInfo?.basic_school_information_dto?.currency ?? 'NGN';

  let errors;

  const {
    countries,
    states,
    selectedCountry,
    selectedState,
    setSelectedCountry,
    setSelectedState,
  } = useGeoLocation({
    initialCountry: country ? { label: country.name, value: country } : undefined,
    initialState: state ? { label: state.state_name, value: state, extra: state } : undefined,
  });

  const { uploadSchoolLogo, logoLoading } = useLogoUpload();
  const { uploadSignature, signatureLoading } = useSignatureUpload();
  const { CheckIfFromOnboarding } = useOnboarding();

  const handleUpdatePicture = useCallback(
    (file) => {
      setFile(file);
      setIsDirty(true);
      const data = new FormData();
      data.append('logo', file);
      uploadSchoolLogo(data, () => setEditLogo(false));
    },
    [uploadSchoolLogo, setEditLogo],
  );

  const handleUpdateSignature = useCallback(
    (file) => {
      setFile(file);
      setIsDirty(true);
      const data = new FormData();
      data.append('principal-signature', file);
      uploadSignature(data, () => setEditSignature(false));
    },
    [uploadSignature, setEditSignature],
  );

  const handleSubmit = () => {
    let school;
    validateFields((err, values) => {
      if (!phone || (phone?.length || 0) < 6) {
        return Notify('Please enter a valid phone number', { status: 'error' });
      }
      if (!selectedCountry) {
        return Notify('Please select a valid country', { status: 'error' });
      }
      if (!err) {
        school = {
          currency: currency,
          school_id: schoolID,
          school_name: values.school_name,
          short_name: values.short_name,
          motto: values.motto,
          website: values.website,
          owner: values.owner,
          phone_number: phone,
          email: values.email,
          color,
          school_type: values.school_type.value,
          address: values.address,
          country: selectedCountry?.value,
          state: selectedState?.value,
          support_email: values.support_email,
          support_phone_number: support_phone,
          callback: () => CheckIfFromOnboarding('SCHOOL_INFORMATION'),
        };
        schoolConfig(school);
        setIsDirty(true);
      } else {
        Notify('Please fill all required fields.', { status: 'info' });
        return;
      }
    });
  };

  const width = useBreakpointValue({ base: '100%', md: '60%' });
  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  return (
    <Fragment>
      <JoyrideComponent steps={steps} />
      <Box error={errors}>
        <Spacer space={30} />
        <SectionCard
          width={width}
          title="School Logo"
          margin="0 0 30px 0"
          dashedBorder
          className="second_step"
        >
          <Box pad="15px 30px 30px">
            <Text uppercase bold size="11px">
              School Logo
            </Text>
            <Spacer />

            <Box align="center">
              {editLogo ? (
                <>
                  <MyCropper
                    imageName="school_logo"
                    loading={logoLoading}
                    onUpload={handleUpdatePicture}
                    // @ts-ignore
                    style={{ margin: 'auto' }}
                  />
                  <Button
                    pale
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    // elevate="low"
                    onClick={() => setEditLogo(false)}
                    style={{ width: '30%', marginTop: '10px' }}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Box>
                    <Avatar
                      curved
                      color="#FFF"
                      src={`${photo}?id=${Date.now()}`}
                      name=""
                      size="150px"
                      margin="0 10px"
                    />
                  </Box>
                  <Box margin="10px 0 0">
                    <Button
                      color="#FFF"
                      fontColor={Theme.PrimaryGrey}
                      round
                      elevate="low"
                      onClick={() => setEditLogo(true)}
                    >
                      Upload Photo
                    </Button>
                  </Box>
                  {/* <ImageUploader
                    mini
                    onChange={handleUpdatePicture}
                    loading={logoLoading}
                    imageName="school_logo"
                    placeholder={photo}
                  /> */}
                </>
              )}
            </Box>
          </Box>
        </SectionCard>
        <SectionCard
          pad="20px"
          title="School Information"
          width={width}
          margin="0 0 20px 0"
          dashedBorder
        >
          <SectionCard pad="30px" margin="0 0 30px 0" dashedBorder className="first_step">
            <Grid default="100%" sm="1fr">
              <Box display="block" pad="15px 0 30px">
                <PrimaryInput
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  placeholder="Enter school name"
                  required
                  label="School Name"
                  width="100%"
                  error={(errors = getFieldError('school_name') ? 'School name is required' : null)}
                  {...getFieldProps('school_name', {
                    initialValue: schoolInfo?.basic_school_information_dto?.school_name,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            </Grid>
            <Grid default="1fr 1fr" sm="1fr">
              <Box pad="15px 0 30px">
                <PrimaryInput
                  placeholder="Enter school owner's name"
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  label="School Owner"
                  required
                  width="100%"
                  error={
                    (errors = getFieldError('owner') ? "School owner's name is required" : null)
                  }
                  {...getFieldProps('owner', {
                    initialValue: schoolInfo?.basic_school_information_dto?.owner
                      ? schoolInfo?.basic_school_information_dto?.owner
                      : nameOrder({ data: currentUser }),
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="15px 0 30px">
                <PrimaryInput
                  disabled={true}
                  placeholder="Enter school's short name"
                  required
                  label="School Short Name"
                  width="100%"
                  {...getFieldProps('short_name', {
                    initialValue: schoolInfo?.basic_school_information_dto?.short_name,
                  })}
                />
              </Box>
            </Grid>
            <Grid default="1fr 3fr">
              <Box pad="15px 0 30px">
                <Select
                  label="School Type"
                  disable={!isDirty}
                  onClick={() => setIsDirty(true)}
                  name="school_type"
                  options={[
                    { label: 'PRIVATE', value: 'PRIVATE' },
                    { label: 'PUBLIC', value: 'PUBLIC' },
                  ]}
                  required
                  error={(errors = getFieldError('school_type') ? 'School type is required' : null)}
                  {...getFieldProps('school_type', {
                    initialValue: {
                      label: schoolInfo?.basic_school_information_dto?.school_type,
                      value: schoolInfo?.basic_school_information_dto?.school_type,
                    },
                    rules: [{ required: true }],
                  })}
                />
              </Box>
              <Box pad="15px 0 30px">
                <PrimaryInput
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  placeholder="Enter school's motto"
                  label="School Motto"
                  width="100%"
                  error={(errors = getFieldError('motto') ? 'School motto is required' : null)}
                  {...getFieldProps('motto', {
                    initialValue: schoolInfo?.basic_school_information_dto?.motto,
                  })}
                />
              </Box>
            </Grid>
            <Grid default="100%">
              <Box display="block" pad="15px 0 30px">
                <TextArea
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  placeholder="Enter school address"
                  label="School Address"
                  width="100%"
                  height="100px"
                  required
                  error={(errors = getFieldError('address') ? 'Address is required' : null)}
                  {...getFieldProps('address', {
                    initialValue: schoolInfo?.basic_school_information_dto?.address,
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            </Grid>
            <Grid default="1fr 1fr">
              <Box pad="15px 0">
                <Select
                  disable={!isDirty}
                  onClick={() => setIsDirty(true)}
                  placeholder="Select country"
                  style={{ width: '100%' }}
                  label="Country"
                  name="country"
                  required
                  options={countries.map((country) => {
                    return {
                      label: country.name,
                      value: country,
                      iso3: country.iso3,
                    };
                  })}
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e);
                    setSelectedState(null);
                  }}
                  error={(errors = getFieldError('country') ? 'Country is required' : null)}
                />
              </Box>
              <Box pad="15px 0 30px">
                <Select
                  placeholder="Select State"
                  disable={!isDirty}
                  onClick={() => {
                    setIsDirty(true);
                  }}
                  style={{ width: '100%' }}
                  label="State/Province"
                  name="state"
                  options={states.map((state) => {
                    return {
                      label: state.state_name,
                      value: state,
                    };
                  })}
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e);
                  }}
                  error={(errors = getFieldError('state') ? 'State is required' : null)}
                />
              </Box>
            </Grid>
            <Grid default="10% 90%" sm="18% 82%" gap="0">
              <Box pad="15px 0 30px">
                <PrimaryInput
                  label="Website"
                  placeholder="www."
                  disabled
                  type="text"
                  // @ts-ignore
                  style={{
                    borderRadius: `${Theme.PrimaryRadius} 0 0 ${Theme.PrimaryRadius}`,
                  }}
                />
              </Box>
              <Box pad="15px 0 30px">
                <PrimaryInput
                  width="100%"
                  placeholder="e.g myschoolname.com.ng"
                  name="website"
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  error={(errors = getFieldError('website') ? 'website is required' : null)}
                  {...getFieldProps('website', {
                    initialValue: schoolInfo?.basic_school_information_dto?.website,
                  })}
                />
              </Box>
            </Grid>
            <Grid default="100%">
              <Box display="block" pad="15px 0 30px">
                <PrimaryInput
                  width="100%"
                  placeholder="e.g myschoolname.com.ng"
                  name="School URL"
                  label="SCHOOL URL"
                  disabled
                  {...getFieldProps('school_url', {
                    initialValue: schoolInfo?.basic_school_information_dto?.school_url,
                  })}
                />
              </Box>
            </Grid>
          </SectionCard>
          <SectionCard title="Theme Color" margin="0 0 30px 0" dashedBorder className="second_step">
            <Box display="block" pad="10px 30px 30px">
              <Text uppercase bold size="11px">
                Select School Color
              </Text>
              <SectionCard pad="15px">
                <Box onClick={() => setIsDirty(true)}>
                  <FlexiColor
                    colors={colors}
                    color={schoolInfo?.basic_school_information_dto?.color}
                    handleChange={(val) => {
                      setColor(val);
                    }}
                  />
                </Box>
              </SectionCard>
              {/* <TwitterPicker width="100%" colors={colors}/> */}
            </Box>
          </SectionCard>
          <SectionCard
            title="School Contact"
            pad="30px 30px 15px"
            margin="0 0 30px 0"
            dashedBorder
            className="third_step"
          >
            <Grid default="repeat(2, 1fr)">
              <Box pad="15px 0 15px">
                <PhoneNumberInput
                  width="100%"
                  label="Phone Number"
                  value={phone}
                  onValueChange={setPhone}
                  disabled={!isDirty}
                  defaultCountry={country}
                  required
                  onWrapperClick={() => setIsDirty(true)}
                />
              </Box>
              <Box pad="15px 0 15px">
                <PrimaryInput
                  placeholder="Enter email address"
                  label="Email Address"
                  width="100%"
                  name="email"
                  required
                  disabled={!isDirty}
                  onClick={() => setIsDirty(true)}
                  error={(errors = getFieldError('email') ? 'email is required' : null)}
                  {...getFieldProps('email', {
                    initialValue: schoolInfo?.basic_school_information_dto?.email,
                    rules: [{ type: 'email', required: true }],
                  })}
                />
              </Box>
            </Grid>
          </SectionCard>

          <Box display="block" pad="0 0 10px">
            <SectionCard
              title="Technical Contact"
              pad="30px 30px 15px"
              margin="10px 0 30px 0"
              dashedBorder
              className="fourth_step"
              description="Technical Contact is the information of the lead ICT/Technical
            Engineer/System Information Personnel managing the system. All
            technical or system issues will be addressed to this contact."
            >
              <Grid default="1fr 1fr">
                <Box pad="15px 0 15px">
                  <PhoneNumberInput
                    width="100%"
                    label="Phone Number"
                    value={support_phone}
                    onValueChange={setSupportPhone}
                    disabled={!isDirty}
                    defaultCountry={country}
                    onWrapperClick={() => setIsDirty(true)}
                  />
                </Box>
                <Box pad="15px 0 15px">
                  <PrimaryInput
                    placeholder="Enter email address"
                    label="Email Address"
                    width="100%"
                    name="support_email"
                    onClick={() => setIsDirty(true)}
                    disabled={!isDirty}
                    error={
                      (errors = getFieldError('support_email')
                        ? "Techical support officer's email is required"
                        : null)
                    }
                    {...getFieldProps('support_email', {
                      initialValue: schoolInfo?.basic_school_information_dto?.support_email,
                      rules: [{ type: 'email', required: false }],
                    })}
                  />
                </Box>
              </Grid>
            </SectionCard>
          </Box>

          <Box align="right" pad="0 0 10px 0">
            <Button
              progress={buttonLoading}
              className="fifth_step"
              onClick={() => handleSubmit()}
              disabled={!isDirty}
            >
              Save Changes
            </Button>
          </Box>
        </SectionCard>

        <SectionCard
          title="Principal's Signature"
          width={width}
          pad="0 0 230px 0"
          className="second_step"
          dashedBorder
        >
          <Box pad="15px 30px 30px">
            <Text uppercase bold size="11px">
              Select Signature Image
            </Text>
            <Spacer />
            <Box align="center">
              {editSignature ? (
                <>
                  <MyCropper
                    imageName="principal_signature"
                    loading={signatureLoading}
                    onUpload={handleUpdateSignature}
                    // @ts-ignore
                    style={{ margin: 'auto' }}
                  />
                  <Button
                    pale
                    color={Theme.PrimaryGrey}
                    fontColor={Theme.PrimaryGrey}
                    // elevate="low"
                    onClick={() => setEditSignature(false)}
                    style={{ width: '30%', marginTop: '10px' }}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Box>
                    <Avatar
                      curved
                      color="#FFF"
                      src={`${signature}?id=${Date.now()}`}
                      name=""
                      size="150px"
                      margin="0 10px"
                    />
                  </Box>
                  <Box margin="10px 0 0">
                    <Button
                      color="#FFF"
                      fontColor={Theme.PrimaryGrey}
                      round
                      elevate="low"
                      onClick={() => setEditSignature(true)}
                    >
                      Upload Photo
                    </Button>
                  </Box>
                  {/* <ImageUploader
                      mini
                      onChange={handleUpdateSignature}
                      loading={signatureLoading}
                      imageName="principal_signature"
                      placeholder={signature}
                    /> */}
                </>
              )}
            </Box>
          </Box>
        </SectionCard>
      </Box>
    </Fragment>
  );
};

const mapStateToProps = createStructuredSelector({
  buttonLoading: selectButtonLoading,
  countries: selectCountries,
  states: selectStates,
  schoolId: selectSchoolId,
  schoolInfo: selectSchoolInfo,
  currentUser: selectCurrentUser,
});

const mapDispatchToProps = (dispatch) => ({
  schoolConfig: (data) => dispatch(manageSchoolInfoStart(data)),
  fetchCountries: () => dispatch(fetchCountriesStart()),
  fetchStates: (data) => dispatch(fetchStatesStart(data)),
  fetchSchoolConfig: (id) => dispatch(fetchSchoolInfoStart(id)),
});
export default connect(mapStateToProps, mapDispatchToProps)(createForm()(SchoolInformation));
