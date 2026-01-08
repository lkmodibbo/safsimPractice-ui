import {
  Box,
  Button,
  Checkbox,
  Input,
  Loader,
  Notify,
  Select,
  Spacer,
  Tag,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import { SunTextEditor } from 'components/Editor/SunEditor';
import PhoneNumberInput from 'components/Input/PhoneInput';
import TimeInput from 'components/TimeInput';
import BreadCrumbs from 'components/breadcrumb';
import DatePicker from 'components/datepicker';
import { Uploader } from 'components/fileUploader/Uploader';
import { Theme } from 'config/theme';
import useAllTermsGet from 'general-hooks/term-hooks/useAllTermsGet';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import useEmailTemplateGet from 'general-hooks/useEmailTemplateGet';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import usePermissions from 'general-hooks/usePermissions';
import useWhatsappTemplateGet from 'general-hooks/useWhatsappTemplateGet';
import {
  CreateMessageRequest,
  MessageAttachmentDto,
  MessageDto,
  MessageTemplateResponse,
  UpdateMessageRequest,
} from 'generated';
import moment from 'moment';
import { lighten } from 'polished';
import { createForm } from 'rc-form';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import ReactHtmlParser from 'react-html-parser';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { getSessionStart } from 'redux/configuration/actions';
import { selectSessionsInfo } from 'redux/configuration/selector';
import { PRIVILEGES } from 'utils/privileges';
import { MonthType } from 'utils/types';
import {
  useNotificationPost,
  useNotificationPut,
  useNotificationSingleGet,
} from '../hooks/useNotification.service';
import { SpeechBubble } from '../style';

const FREQUENCY_OPTIONS = [
  { label: 'DAILY', value: 'DAILY' },
  { label: 'WEEKLY', value: 'WEEKLY' },
  { label: 'BI WEEKLY', value: 'BI_WEEKLY' },
  { label: 'MONTHLY', value: 'MONTHLY' },
];

type IChannelState = {
  WHATSAPP: boolean;
  EMAIL: boolean;
  SMS: boolean;
  IN_APP: boolean;
};

const initialChannelState: IChannelState = {
  WHATSAPP: false,
  SMS: false,
  EMAIL: false,
  IN_APP: false,
};

type ICreateNotificationProps = {
  open: boolean;
  onClose: () => void;
  callBack: () => void;
  notificationData: MessageDto | null;
  editMode: boolean;
  form: any;
};

type IFileProps = {
  lastModified: string;
  lastModifiedDate: string;
  name: string;
  size: string;
  type: string;
  webkitRelativePath: string;
};

const initialGroupRecipientOptions = [
  { value: 'ALL_PARENTS', label: 'PARENTS' },
  { value: 'ALL_STAFF', label: 'ALL_STAFF' },
];

const CreateNotificationModal = (props: ICreateNotificationProps): JSX.Element => {
  // state props recieved
  const { open, editMode } = props;

  // Dispatch props recieved
  const { onClose, form, callBack } = props;
  const {
    getFieldError,
    getFieldProps,
    validateFields,
    getFieldValue,
    resetFields,
    setFieldsValue,
  } = form;
  const history = useNavigate();
  const { notification_id } = useParams();

  const [fileList, setFileList] = useState<any[]>([]);
  const [attachmentsToRemove, setAttachmentsToRemove] = useState<MessageAttachmentDto[]>([]);
  const { terms: termList } = useAllTermsGet({});
  const { whatsAppTemplateList } = useWhatsappTemplateGet();
  const { emailTemplates } = useEmailTemplateGet();

  const { loadingCreate, createNotification } = useNotificationPost();
  const { loadingEdit, editNotification } = useNotificationPut();
  const {
    loading: loadingFetch,
    notificationData,
    fetchNotificationSingle,
  } = useNotificationSingleGet();

  useEffect(() => {
    if (notification_id) {
      fetchNotificationSingle({ notificationId: notification_id });
    }
  }, [fetchNotificationSingle, notification_id]);

  const [showAdditionalFilter, setShowAdditionalFilter] = useState(false);
  const [instantMessage, setInstantMessage] = useState<boolean>(false);
  const [bodyMessage, setBodyMessage] = useState<string>(
    editMode && notificationData?.body ? notificationData?.body : '',
  );
  const [dateData, setDateData] = useState<any>(
    editMode ? moment(notificationData?.start_date).format('l') : moment(new Date()).format('l'),
  );
  const [recurring, setRecurring] = useState<boolean>(
    editMode && notificationData?.type === 'RECURRING' ? true : false,
  );
  const [groupRecipientList, setGroupRecipientList] = useState<any[]>([]);
  const [channel, setChannel] = useState<IChannelState>(initialChannelState);
  const [recipientEmailInput, setRecipientEmailInput] = useState<string>('');
  const [recipientEmails, setRecipientEmails] = useState<string[]>([]);
  const [recipientNumbers, setRecipientNumbers] = useState<string[]>([]);
  const currentTermInEdit = termList.find((term) => term.term_id === notificationData?.term_id);
  const currentSessionInEdit = currentTermInEdit && {
    label: currentTermInEdit?.session?.name,
    value: currentTermInEdit?.session?.id,
  };
  const [selectedSession, setSelectedSession] = useState({} as Record<string, string>);
  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());
  const [phone, setPhone] = useState('');

  const isTermly = useIsTermlySetup();

  const { classLevels } = useClassLevelsFetch();

  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();

  const { checkPermission } = usePermissions();
  const messageNotificationCreate_P = useMemo(
    () => checkPermission(PRIVILEGES.MESSAGE_NOTIFICATION_CREATE),
    [checkPermission],
  );

  const messageNotificationUpdate_P = useMemo(
    () => checkPermission(PRIVILEGES.MESSAGE_NOTIFICATION_UPDATE),
    [checkPermission],
  );

  useEffect(() => {
    dispatch(getSessionStart());
  }, [dispatch]);

  const sessionsData = useSelector(selectSessionsInfo);

  const termsInSelectedSession = termList?.filter(
    (term) => term?.session?.id === selectedSession?.value,
  );

  // const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
  const EMAIL_REGEX = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/g;
  const NUMBER_REGEX = /^[+]*[0-9]{10,13}/g;

  const editorRef: any = useRef(null);

  const handleChannelChange = ({ value, type }) => {
    switch (type) {
      case 'WHATSAPP':
        setChannel({ WHATSAPP: value, SMS: false, EMAIL: false, IN_APP: false });
        break;

      case 'SMS':
        setChannel({ WHATSAPP: false, SMS: value, EMAIL: false, IN_APP: false });
        setInstantMessage(true);
        break;

      case 'EMAIL':
        setChannel({ WHATSAPP: false, SMS: false, EMAIL: value, IN_APP: false });
        break;

      default:
        const data = { ...channel, WHATSAPP: false };
        data[type] = value;
        setChannel(data);
        break;
    }
    setGroupRecipientList(initialGroupRecipientOptions);
    setRecipientEmails([]);
    setRecipientNumbers([]);
  };

  const handleTemplateChange = (elem: MessageTemplateResponse) => {
    resetFields(['groupRecipients', 'termId']);
    setBodyMessage('');
    setGroupRecipientList(
      elem?.recipients
        ? elem?.recipients?.map?.((item) => ({
            label: item.value.replace(/_/g, ' '),
            value: item.value,
          }))
        : [],
    );
    setRecipientEmails([]);
    setRecipientNumbers([]);
    if (elem.value_is_editable !== 'EDITABLE') {
      setFieldsValue({ title: elem?.id?.replace(/_/g, ' ') });
    } else {
      setFieldsValue({ title: '' });
    }
  };

  // function to turn email to tags
  const handleKeyDown = (event, isBlur = false) => {
    const addEmail = () => {
      const isValidEmailFormat = EMAIL_REGEX.test(recipientEmailInput);
      const isValidNummberFormat = NUMBER_REGEX.test(recipientEmailInput);
      if (
        (isValidEmailFormat && channel.EMAIL) ||
        !recipientEmailInput ||
        (isValidNummberFormat && channel.WHATSAPP)
      ) {
        const recipientsCopy = channel.WHATSAPP ? [...recipientNumbers] : [...recipientEmails];
        if (!recipientsCopy.includes(recipientEmailInput)) {
          recipientsCopy.push(recipientEmailInput);
          if (channel.EMAIL) {
            setRecipientEmails(recipientsCopy);
          }
          if (channel.WHATSAPP) {
            setRecipientNumbers(recipientsCopy);
          }
          setRecipientEmailInput('');
        }
        event.preventDefault();
      } else {
        if (isBlur) {
          setRecipientEmailInput('');
          return;
        }
        setErrors((err) => ({ ...err, recipientEmails: 'invalid email' }));
      }
    };
    if (!recipientEmailInput) return;
    if (isBlur) {
      addEmail();
      return;
    }

    switch (event.key) {
      case 'Enter':
      case 'Tab':
      case ' ':
        addEmail();
        return;
      default:
        return;
    }
  };

  const handleFileUpload = (file) => {
    const isLt2M = file.size / 1024 / 1024 < 2.5;
    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'error' });
      return;
    }
    setFileList((prev) => [file, ...prev]);
  };

  const removeFile = (name) => {
    const newList = fileList?.filter((item) => item?.name !== name);
    setFileList(newList);
  };

  const removeOldFile = (file: MessageAttachmentDto) => {
    setAttachmentsToRemove([...attachmentsToRemove, file]);
  };

  const onSubmit = () => {
    const channelList: string[] = [];
    for (const [channelKey, channelValue] of Object.entries(channel)) {
      if (channelValue) {
        channelList.push(channelKey);
      }
    }

    if (channelList.length > 0) {
      type IrecipientType = { type: string; value: string };
      const recipientAddress: IrecipientType[] = recipientEmails.map((item) => ({
        type: 'EMAIL',
        value: item,
      }));

      recipientNumbers.forEach((item) => recipientAddress.push({ type: 'NUMBER', value: item }));

      const groupRecipientList = getFieldValue('groupRecipients');
      if (groupRecipientList) {
        groupRecipientList?.forEach((item) =>
          recipientAddress.push({ type: 'GROUP', value: item.value }),
        );
      }

      // Check Recipient count
      if (recipientAddress.length > 0) {
        validateFields((error, values) => {
          if (!error) {
            if (
              channel.WHATSAPP ||
              values?.emailTemplate?.value_is_editable === 'NON_EDITABLE' ||
              bodyMessage
            ) {
              // Create Whatsapp or In-App or Email payload structure
              const payload = {
                title: values?.title,
                body: channel.WHATSAPP ? '' : bodyMessage,
                type: instantMessage
                  ? 'INSTANT'
                  : recurring || selectedTemplate?.id === 'BIRTHDAY_NOTIFICATION'
                  ? 'RECURRING'
                  : 'ONE_OFF',
                channels: channelList,
                recipients: recipientAddress,
                date: moment(dateData).format('YYYY-MM-DD'),
                time: moment(instantMessage ? new Date() : values.startTime).format('HH:mm:00'),
                template_id: channel.WHATSAPP
                  ? values.whatsAppTemplate?.id
                  : values.emailTemplate?.id,
                attendance_alert_threshold: values?.attendance_alert_threshold ?? 1,
              } as CreateMessageRequest;

              if (recurring && !instantMessage) {
                payload['frequency'] = values?.frequency?.value ? values?.frequency?.value : '';
              }

              if (selectedTemplate?.id === 'BIRTHDAY_NOTIFICATION') {
                payload['frequency'] = 'DAILY';
              }

              if (channel?.SMS) {
                payload['confirmation_number'] = phone;
              }

              if (values?.classLevels) {
                payload['class_level_ids'] = values?.classLevels?.map((level) => level?.value);
              }

              if (values?.termId) {
                payload['term_id'] = values?.termId?.value;
              }

              if (!isTermly && selectedDate) {
                payload['year'] = parseInt(moment(selectedDate).format('YYYY'));
                payload['month'] = moment(selectedDate).format('MMMM').toUpperCase() as MonthType;
              }

              const payloadForm = new FormData();
              if (fileList?.length > 0) {
                // Todo: Add condition to check if attachment is allowed for selected template type.
                fileList.map((item) => {
                  payloadForm.append('attachments', item?.file, item?.name);
                });
              }

              if (editMode) {
                const editPayload = {
                  ...payload,
                  channel: channelList[0],
                  id: notificationData?.id,
                  next_send_date: payload.date,
                  status: values.status.value,
                  attachmentsToRemove: attachmentsToRemove,
                } as UpdateMessageRequest;

                const editPayloadBlob = new Blob([JSON.stringify(editPayload)], {
                  type: 'application/json',
                });
                payloadForm.append('updateMessageRequest', editPayloadBlob);
                putNotification(payloadForm);
              } else {
                const payloadBlob = new Blob([JSON.stringify(payload)], {
                  type: 'application/json',
                });
                payloadForm.append('request-body', payloadBlob);
                postNotification(payloadForm);
              }
            } else {
              Notify(`Body message is required field`, { status: 'info', position: 'top-right' });
            }
          }
        });
      } else {
        Notify(`Mininum of 1 Recipient is required field`, {
          status: 'info',
          position: 'top-right',
        });
      }
    } else {
      Notify(`Channel is required field`, { status: 'info', position: 'top-right' });
    }
  };

  const postNotification = async (payload: FormData) => {
    const { success, error, response } = await createNotification(payload);
    if (success) {
      history('/other-configs');
    }
  };

  const putNotification = async (payload: FormData) => {
    const { success, error, response } = await editNotification(payload);
    if (success) {
      history('/other-configs');
    }
  };

  useEffect(() => {
    if (editMode) {
      const channels = {
        ...initialChannelState,
      };
      if (notificationData?.channels) {
        notificationData?.channels.forEach((item) => {
          if (item.name) {
            channels[item.name] = true;
          }
        });
      }
      setChannel(channels);

      const groupRecipientList: any[] = [];
      const recipientEmailsList: string[] = [];
      const recipientNumberList: string[] = [];
      notificationData?.recipients?.forEach((item) => {
        if (item.type === 'GROUP') {
          groupRecipientList.push({ ...item, label: item.value });
          return false;
        }
        if (item.type === 'EMAIL') {
          if (item.value) {
            recipientEmailsList.push(item.value);
          }
        }
        if (item.type === 'NUMBER') {
          if (item.value) {
            recipientNumberList.push(item.value);
          }
        }
      });
      setRecipientEmails(recipientEmailsList ? recipientEmailsList : []);
      setRecipientNumbers(recipientNumberList ? recipientNumberList : []);
      // // setGroupRecipient(groupRecipientList);
      setFieldsValue({ groupRecipients: groupRecipientList });
    }
  }, [editMode, notificationData, setFieldsValue]);

  useEffect(() => {
    if (editMode) {
      notificationData?.channels?.forEach((item) => {
        if (item.name === 'WHATSAPPP') {
          const whatsapp_template = whatsAppTemplateList?.find(
            (item) => item.id === notificationData.template_id,
          );
          if (whatsapp_template?.id) {
            setFieldsValue({
              whatsAppTemplate: { ...whatsapp_template, label: whatsapp_template.id },
            });
          }
        }
        if (item?.name === 'EMAIL') {
          const email_template = emailTemplates?.find(
            (item) => item.id === notificationData.template_id,
          );
          if (email_template?.id) {
            setFieldsValue({ emailTemplate: { ...email_template, label: email_template.id } });
          }
        }
      });
    }
  }, [editMode, emailTemplates, whatsAppTemplateList, setFieldsValue, notificationData]);

  const isBodyEditable =
    getFieldValue('emailTemplate')?.value_is_editable === 'EDITABLE' ? true : false;

  const emailTemplateBody = getFieldValue('emailTemplate')?.value
    ? getFieldValue('emailTemplate')?.value
    : false;

  let isAddedRecipientAllowed = false;
  let isAttachmentAllowed = false;

  let selectedTemplate;
  if (channel.WHATSAPP) {
    selectedTemplate = getFieldValue('whatsAppTemplate');
    isAddedRecipientAllowed =
      selectedTemplate?.allow_additional_recipients === 'EDITABLE' ? true : false;
  }
  if (channel.EMAIL) {
    selectedTemplate = getFieldValue('emailTemplate');
    isAddedRecipientAllowed =
      selectedTemplate?.allow_additional_recipients === 'EDITABLE' ? true : false;
    isAttachmentAllowed = selectedTemplate?.allow_attachments === 'ALLOWED' ? true : false;
  }

  const handleSmsBodyMessageChange = (e) => {
    const value = e.target.value;
    if (value.length <= 480) {
      setBodyMessage(value);
    } else return;
  };

  return (
    <Fragment>
      <Box pad="20px">
        <BreadCrumbs
          links={[{ path: `/other-configs`, text: 'Scheduled Messages' }]}
          last={`${editMode ? `Edit` : `Create`} Message`}
        />

        {loadingFetch ? (
          <Box pad="20px" display="flex">
            <Loader style={{ margin: 'auto' }} />
          </Box>
        ) : (
          <Box
            style={{
              border: `0.5px solid ${Theme.PrimaryBorderColor}`,
              borderRadius: Theme.SecondaryRadius,
            }}
          >
            <Box
              pad="20px 30px 30px 30px"
              style={{ borderBottom: `0.5px solid ${Theme.PrimaryBorderColor}` }}
            >
              <Box style={{ maxWidth: '600px' }}>
                <Box
                  pad="10px 0 20px 0"
                  style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
                >
                  <Box
                    pad="5px"
                    style={{
                      border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                      borderRadius: Theme.SecondaryRadius,
                    }}
                  >
                    <i
                      className="saf-quote-up"
                      style={{
                        background: `${Theme.PrimaryBorderColor}50`,
                        // color: Theme.PrimaryBorderColor,
                        fontSize: '24px',
                        borderRadius: Theme.SecondaryRadius,
                      }}
                    />
                  </Box>
                  <Box>
                    <Text block size="18px">
                      Channels & Groups
                    </Text>
                    {/* <Spacer /> */}
                    <Text>Title of the template and its session</Text>
                  </Box>
                </Box>
                {/* START :  Enter Message Title */}
                <Box pad="10px 0">
                  <Input
                    width="100%"
                    placeholder="Enter title"
                    label={
                      <Text size="12px" style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                        Title
                      </Text>
                    }
                    name="title"
                    required
                    error={getFieldError('title') ? 'Title is required' : null}
                    {...getFieldProps('title', {
                      initialValue: editMode ? notificationData?.title : '',
                      rules: [{ required: true }],
                    })}
                    spaceTop="10px"
                  />
                </Box>
                {/* END :  Enter Message Title */}
                {/* START :  select channels */}
                <Box pad="15px 0">
                  <Box className="channels">
                    <Box margin="0 0 10px 0">
                      <Text size="12px">Select channels</Text>
                    </Box>
                    <Box style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      {/* <span
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          handleChannelChange({ value: !channel?.WHATSAPP, type: 'WHATSAPP' })
                        }
                      >
                        <Checkbox
                          label={
                            <Box
                              margin="0 0 0 -5px"
                              display="flex"
                              style={{ alignItems: 'center' }}
                            >
                              <i className="saf-whatsapp-1" style={{ fontSize: '18px' }} />
                              <Text style={{ margin: '0 0 0 5px' }}> WhatsApp </Text>
                            </Box>
                          }
                          elevate="high"
                          spaceLeft="-8px"
                          lineColor={Theme.PrimaryBorderColor}
                          thickness="1.5px"
                          checked={channel?.WHATSAPP}
                        />
                      </span> */}
                      <span
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleChannelChange({ value: !channel?.SMS, type: 'SMS' })}
                      >
                        <Checkbox
                          label={
                            <Box
                              margin="0 0 0 -5px"
                              display="flex"
                              style={{ alignItems: 'center' }}
                            >
                              <i className="saf-message-text" style={{ fontSize: '18px' }} />
                              <Text style={{ margin: '0 0 0 5px' }}> SMS </Text>
                            </Box>
                          }
                          elevate="high"
                          spaceLeft="-8px"
                          lineColor={Theme.PrimaryBorderColor}
                          thickness="1.5px"
                          checked={channel?.SMS}
                        />
                      </span>
                      <span
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          handleChannelChange({ value: !channel?.EMAIL, type: 'EMAIL' })
                        }
                      >
                        <Checkbox
                          label={
                            <Box
                              margin="0 0 0 -5px"
                              display="flex"
                              style={{ alignItems: 'center' }}
                            >
                              <i className="saf-sms" style={{ fontSize: '18px' }} />
                              <Text style={{ margin: '0 0 0 5px' }}> Email</Text>
                            </Box>
                          }
                          elevate="high"
                          spaceLeft="-8px"
                          lineColor={Theme.PrimaryBorderColor}
                          thickness="1.5px"
                          checked={channel?.EMAIL}
                        />
                      </span>
                    </Box>
                  </Box>
                </Box>
                {/* END :  select channels */}

                {/* START :  select Channel Template */}
                {(channel?.EMAIL || channel?.WHATSAPP) && (
                  <>
                    <Box pad="15px 0">
                      {channel.EMAIL && (
                        <Select
                          label={
                            <Text
                              size="12px"
                              style={{ textTransform: 'capitalize', fontWeight: '500' }}
                            >
                              Email Template
                            </Text>
                          }
                          block
                          placeholder="Select template..."
                          required
                          options={emailTemplates.map((item) => ({
                            ...item,
                            label: item.id?.replace(/_/g, ' '),
                          }))}
                          error={
                            getFieldError('emailTemplate') ? 'Email Template is required' : null
                          }
                          {...getFieldProps('emailTemplate', {
                            initialValue: null,
                            rules: [{ required: true }],
                            onChange: (elem) => handleTemplateChange(elem),
                          })}
                          style={{ margin: 'auto 0' }}
                        />
                      )}

                      {channel.WHATSAPP && (
                        <Select
                          label={
                            <Text
                              size="12px"
                              style={{ textTransform: 'capitalize', fontWeight: '500' }}
                            >
                              WhatsApp Template
                            </Text>
                          }
                          block
                          placeholder="Select template..."
                          required
                          options={whatsAppTemplateList?.map((item) => ({
                            ...item,
                            label: item.id?.replace(/_/g, ' '),
                          }))}
                          error={
                            getFieldError('whatsAppTemplate')
                              ? 'WhatsApp Template is required'
                              : null
                          }
                          {...getFieldProps('whatsAppTemplate', {
                            initialValue: null,
                            rules: [{ required: true }],
                            onChange: (elem) => handleTemplateChange(elem),
                          })}
                          style={{ margin: 'auto 0' }}
                        />
                      )}
                    </Box>

                    {(selectedTemplate?.id === 'ABSENCE_ALERT' ||
                      selectedTemplate?.id === 'LATENESS_ALERT') && (
                      <Box
                        pad="10px 0"
                        display="flex"
                        style={{ gap: '10px', alignItems: 'center' }}
                      >
                        <Input
                          type="number"
                          min={1}
                          style={{ width: '100px' }}
                          error={
                            getFieldError('attendance_alert_threshold')
                              ? 'Attendance threshold must be a number'
                              : null
                          }
                          {...getFieldProps('attendance_alert_threshold', {
                            initialValue: notificationData?.attendance_alert_threshold ?? 1,
                            rules: [
                              { required: true },
                              { type: 'number', min: 1, message: 'Value must be at least 1' },
                            ],
                            getValueFromEvent: (e) => Number(e?.target?.value),
                          })}
                        />{' '}
                        <Text>Attendance Alert Threshold</Text>
                      </Box>
                    )}

                    {selectedTemplate?.filters?.includes('TERM_ID') ||
                    selectedTemplate?.id === 'SCHOOL_FEES_INVOICE' ? (
                      <Box>
                        {isTermly ? (
                          <Box
                            pad="15px 0"
                            style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
                          >
                            <Select
                              label={
                                <Text
                                  size="12px"
                                  style={{ textTransform: 'capitalize', fontWeight: '500' }}
                                >
                                  Select a session
                                </Text>
                              }
                              block
                              placeholder="Select a session..."
                              options={sessionsData?.map((item) => ({
                                value: item.id,
                                label: `${item?.name}`,
                              }))}
                              onChange={(e) => {
                                setSelectedSession(e);
                              }}
                              value={currentSessionInEdit}
                            />
                            <Select
                              label={
                                <Text
                                  size="12px"
                                  style={{ textTransform: 'capitalize', fontWeight: '500' }}
                                >
                                  Select a term
                                </Text>
                              }
                              block
                              placeholder="Select a term..."
                              options={termsInSelectedSession?.map((item) => ({
                                ...item,
                                value: item.term_id,
                                label: `${item?.school_term_definition?.name} (${item?.session?.name})`,
                              }))}
                              {...getFieldProps('termId', {
                                rules: [],
                                initialValue: editMode
                                  ? {
                                      label: currentTermInEdit?.school_term_definition?.name,
                                      value: notificationData?.term_id,
                                    }
                                  : null,
                              })}
                            />
                          </Box>
                        ) : (
                          <Box style={{ display: 'flex' }} margin="20px 0">
                            <DatePicker
                              label={<Text size="10px">Month/Year</Text>}
                              hideDay
                              value={selectedDate}
                              onDateChange={(date) =>
                                setSelectedDate(moment(date).startOf('month').toISOString())
                              }
                            />
                          </Box>
                        )}
                      </Box>
                    ) : null}
                  </>
                )}
                {/* END :  select Channel Template */}
                {/* START:  Select group recipient */}
                <Box pad="15px 0">
                  <Box className="channels">
                    <Box>
                      <Box margin="0 0 10px 0">
                        <Text size="12px">Select Group Recipient</Text>
                      </Box>
                      <Select
                        block
                        placeholder="Select Group Recipient..."
                        required
                        options={groupRecipientList.map((item) => ({
                          ...item,
                          value: item.value,
                          label: item.label,
                        }))}
                        isMulti
                        {...getFieldProps('groupRecipients', {
                          initialValue: null,
                          rules: [],
                        })}
                        style={{ margin: 'auto 0' }}
                      />
                    </Box>
                  </Box>
                  {(channel?.SMS || channel?.EMAIL) &&
                    getFieldValue('groupRecipients')?.find(
                      (item) => item?.value === 'ALL_PARENTS',
                    ) && (
                      <Box margin="20px 0">
                        <Box margin="0 0 10px 0">
                          <Text size="12px">Select specific class level(s) to send to parents</Text>
                        </Box>
                        <Select
                          block
                          placeholder="Select Class Levels..."
                          required
                          closeMenuOnSelect={false}
                          options={classLevels?.map((x) => ({
                            label: x?.short_name,
                            value: x?.id,
                          }))}
                          isMulti
                          {...getFieldProps('classLevels', {
                            initialValue: classLevels?.map((x) => ({
                              label: x?.short_name,
                              value: x?.id,
                            })),
                            rules: [],
                          })}
                          style={{ margin: 'auto 0' }}
                        />
                      </Box>
                    )}
                  {/* START : add recipent email manually */}
                  {(channel.WHATSAPP || channel.EMAIL) && isAddedRecipientAllowed ? (
                    <Box pad="15px 0" display="flex" style={{ alignItems: 'center' }}>
                      <Select
                        // error={errors?.recipientEmails}
                        creatable
                        components={{
                          DropdownIndicator: null,
                        }}
                        inputValue={recipientEmailInput}
                        isClearable
                        isMulti
                        label={
                          <Text
                            size="12px"
                            style={{ textTransform: 'capitalize', fontWeight: '500' }}
                          >
                            Recipient {channel.WHATSAPP ? 'Number' : 'Email'}
                          </Text>
                        }
                        menuIsOpen={false}
                        onChange={(_, action) => {
                          if (action?.action === 'remove-value') {
                            setRecipientEmails((e) =>
                              e.filter((a) => a !== action.removedValue.value),
                            );
                            setRecipientNumbers((e) =>
                              e.filter((a) => a !== action.removedValue.value),
                            );
                          }
                        }}
                        onInputChange={setRecipientEmailInput}
                        onKeyDown={handleKeyDown}
                        onBlur={(ev) => handleKeyDown(ev, true)}
                        value={
                          channel.WHATSAPP
                            ? recipientNumbers.map((a) => ({ label: a, value: a }))
                            : recipientEmails.map((a) => ({ label: a, value: a }))
                        }
                        placeholder={channel.WHATSAPP ? '+2348044556655' : 'john.doe@flexisaf.com'}
                        spaceTop="30px"
                        style={{ width: '100%' }}
                      />
                    </Box>
                  ) : null}
                  {/* START : add recipent email manually */}
                </Box>
                {/* END:  select group recipient */}
              </Box>
              <hr style={{ borderTop: `0.5px solid ${Theme.PrimaryBorderColor}` }} />
              {/* START: Instant message */}
              {selectedTemplate?.id !== 'ABSENCE_ALERT' &&
                selectedTemplate?.id !== 'LATENESS_ALERT' &&
                selectedTemplate?.id !== 'BIRTHDAY_NOTIFICATION' && (
                  <Box pad="15px 0">
                    <Checkbox
                      label={
                        <span>
                          <Text bold> Instant Message</Text> <br />
                          <Text>Please check if this message will be sent instantly</Text>
                        </span>
                      }
                      elevate="high"
                      lineColor={Theme.PrimaryBorderColor}
                      thickness="1.5px"
                      checked={instantMessage}
                      onClick={channel?.SMS ? () => {} : () => setInstantMessage(!instantMessage)}
                    />
                  </Box>
                )}
              {channel?.SMS && (
                <Box margin="20px 0">
                  <PhoneNumberInput
                    width="40%"
                    label="Confirmation Number"
                    value={phone}
                    required
                    onValueChange={setPhone}
                  />
                </Box>
              )}
              {/* END: Instant message */}
              {/* START: Recurring message */}
              {!instantMessage &&
              selectedTemplate?.id !== 'ABSENCE_ALERT' &&
              selectedTemplate?.id !== 'LATENESS_ALERT' &&
              selectedTemplate?.id !== 'BIRTHDAY_NOTIFICATION' ? (
                <Fragment>
                  <Box pad="15px 0" style={{ alignItems: 'center', display: 'flex', gap: '10px' }}>
                    <DatePicker
                      label={
                        <Text
                          size="12px"
                          style={{ textTransform: 'capitalize', fontWeight: '500' }}
                        >
                          Start Date
                        </Text>
                      }
                      block
                      placeholder="Select start date.."
                      required
                      minDate={new Date()}
                      onDateChange={(val) => setDateData(val)}
                      value={dateData}
                      style={{ color: Theme.PrimaryFontColor, width: 'fit-content' }}
                    />
                    <Box style={{ margin: '-18px 0 0 0' }}>
                      <TimeInput
                        label={
                          <Text
                            size="12px"
                            style={{ textTransform: 'capitalize', fontWeight: '500' }}
                          >
                            Start time
                          </Text>
                        }
                        {...getFieldProps('startTime', {
                          initialValue:
                            editMode && notificationData?.time ? notificationData.time : '',
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>
                  </Box>
                  <Box pad="15px 0">
                    <Box style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <Box style={{ margin: 'auto 0' }}>
                        <Checkbox
                          label="Repeat"
                          elevate="high"
                          spaceLeft="-8px"
                          lineColor={Theme.PrimaryBorderColor}
                          thickness="1.5px"
                          checked={recurring}
                          onClick={() => setRecurring(!recurring)}
                        />
                      </Box>

                      {recurring && (
                        <Box pad="5px 0 10px">
                          <Select
                            label={
                              <Text
                                size="12px"
                                style={{ textTransform: 'capitalize', fontWeight: '500' }}
                              >
                                Frequency
                              </Text>
                            }
                            block
                            placeholder="Select frequency.."
                            required
                            options={FREQUENCY_OPTIONS}
                            error={getFieldError('frequency') ? 'Frequency is required' : null}
                            {...getFieldProps('frequency', {
                              initialValue:
                                editMode && notificationData?.frequency
                                  ? {
                                      label: notificationData?.frequency,
                                      value: notificationData?.frequency,
                                    }
                                  : { label: 'MONTHLY', value: 'MONTHLY' },
                              rules: [{ required: true }],
                            })}
                            spaceTop
                            style={{ width: '260px' }}
                          />
                        </Box>
                      )}
                    </Box>

                    <Box
                      round="high"
                      pad="10px"
                      background={lighten(0.3, Theme.PrimaryBlue)}
                      style={{ border: `1px solid ${Theme.PrimaryBlue}` }}
                    >
                      <Text>
                        This notification will occur{' '}
                        <span style={{ color: '#0066f5' }}>
                          {recurring ? `repeatedly` : 'only once'}
                        </span>{' '}
                        {getFieldValue('frequency')?.value === 'WEEKLY' && (
                          <span>
                            {' '}
                            on{' '}
                            <span style={{ color: Theme.SecondaryColor }}>
                              {dateData && moment(dateData).format('dddd')}
                            </span>
                          </span>
                        )}
                        .{' '}
                        {recurring && getFieldValue('frequency')?.label
                          ? `This event would occur ${getFieldValue('frequency')?.label}`
                          : ''}
                      </Text>
                    </Box>
                  </Box>
                </Fragment>
              ) : null}

              {/* END: Recurring message */}
              {/* START: Message status */}
              {editMode ? (
                <Box pad="15px 0">
                  <Select
                    label={
                      <Text size="12px" style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                        Status
                      </Text>
                    }
                    placeholder="Select Status"
                    options={[
                      { label: 'ACTIVE', value: 'ACTIVE' },
                      { label: 'INACTIVE', value: 'INACTIVE' },
                    ]}
                    error={getFieldError('status') ? 'status is required' : null}
                    {...getFieldProps('status', {
                      initialValue:
                        editMode && notificationData?.status
                          ? {
                              label: notificationData?.status,
                              value: notificationData?.status,
                            }
                          : null,
                      rules: [{ required: true }],
                    })}
                    spaceTop
                    style={{ width: '260px' }}
                  />
                </Box>
              ) : null}
              {/* END: Message status */}
            </Box>
            <Box pad="20px 30px 30px 30px">
              <Box
                pad="10px 0 20px 0"
                style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
              >
                <Box
                  pad="5px"
                  style={{
                    border: `0.5px solid ${Theme.PrimaryBorderColor}`,
                    borderRadius: Theme.SecondaryRadius,
                  }}
                >
                  <i
                    className="saf-note-21"
                    style={{
                      background: `${Theme.PrimaryBorderColor}50`,
                      // color: Theme.PrimaryBorderColor,
                      fontSize: '24px',
                      borderRadius: Theme.SecondaryRadius,
                    }}
                  />
                </Box>
                <Box>
                  <Text block size="18px">
                    Message Content
                  </Text>
                  <Text>Title of the template and its session</Text>
                </Box>
              </Box>
              <Box pad="15px 0">
                {channel.WHATSAPP && (
                  <Fragment>
                    <Box pad="10px 0">
                      <Text
                        size="12px"
                        style={{ textTransform: 'capitalize', padding: '0 0 5px 0' }}
                      >
                        Template Description
                      </Text>
                      <br />
                      <Box
                        pad="10px"
                        margin="10px 0 0 0"
                        style={{
                          border: `0.5px dashed ${Theme.PrimaryBorderColor}`,
                          borderRadius: '3px',
                        }}
                      >
                        <SpeechBubble>
                          {' '}
                          {getFieldValue('whatsAppTemplate')?.value
                            ? getFieldValue('whatsAppTemplate').value
                            : '-- / --'}
                        </SpeechBubble>
                      </Box>
                    </Box>
                  </Fragment>
                )}
                {channel.SMS && (
                  <Fragment>
                    <Box pad="10px 0">
                      <Text size="12px" style={{ textTransform: 'capitalize' }}>
                        Message
                      </Text>
                      <Spacer />
                      <Box pad="0 0 40px 0">
                        <TextArea
                          value={bodyMessage}
                          onChange={handleSmsBodyMessageChange}
                          height="150px"
                        />
                        <Text block>
                          {bodyMessage?.length ?? 0}/480 Characters,{' '}
                          {Math.floor((bodyMessage?.length - 1) / 160) + 1} SMS
                        </Text>
                      </Box>
                    </Box>
                  </Fragment>
                )}

                {channel.EMAIL && (
                  <Fragment>
                    <Box pad="10px 0">
                      <Text size="12px" style={{ textTransform: 'capitalize' }}>
                        {isBodyEditable ? 'Body' : 'Sample'} Message
                      </Text>
                      <Spacer />
                      {isBodyEditable ? (
                        <Box pad="0 0 40px 0">
                          {/* <Editor
                            apiKey={editorApiKey}
                            onInit={(evt, editor) => (editorRef.current = editor)}
                            value={bodyMessage}
                            onEditorChange={(newValue, editor) => {
                              setBodyMessage(newValue);
                            }}
                            init={{
                              height: 350,
                              menubar: true,
                              plugins: [
                                'advlist',
                                'lists',
                                'charmap',
                                'anchor',
                                'searchreplace',
                                'visualblocks',
                                'insertdatetime',
                                'table',
                                'wordcount',
                                // 'autolink',
                                'link',
                                'image',
                                // 'preview',
                                // 'code',
                                // 'fullscreen',
                                // 'media',
                                // 'code',
                                // 'help',
                              ],
                              toolbar:
                                'undo redo | blocks image | ' +
                                'bold underline italic forecolor | alignleft aligncenter' +
                                'alignright alignjustify | bullist numlist outdent indent | ' +
                                'removeformat | help',
                              file_picker_callback: file_picker_callback,
                              image_title: true,
                              automatic_uploads: false,
                              file_picker_types: 'image',
                              content_style:
                                'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                            }}
                          /> */}

                          <SunTextEditor
                            value={bodyMessage}
                            onChange={(newValue) => setBodyMessage(newValue)}
                            height="300px"
                          />
                        </Box>
                      ) : (
                        <Box
                          pad="5px"
                          margin="10px 0"
                          style={{ border: `0.5px dashed ${Theme.PrimaryBorderColor}` }}
                        >
                          <Text>
                            {emailTemplateBody ? ReactHtmlParser(emailTemplateBody) : `-- / --`}
                          </Text>
                        </Box>
                      )}
                    </Box>
                  </Fragment>
                )}

                {isAttachmentAllowed && (
                  <Box pad="10px 0">
                    <Text size="12px" style={{ textTransform: 'capitalize', fontWeight: '500' }}>
                      Attachments
                    </Text>
                    <Uploader
                      height="80px"
                      multiple={true}
                      callBack={handleFileUpload}
                      types={['image/jpeg']}
                    />
                    <Box pad="10px 0">
                      {fileList?.map((item, index) => {
                        return (
                          <Tag color={Theme.PrimaryGrey} key={index}>
                            <i
                              className="saf-document-text-1"
                              style={{ cursor: 'pointer', margin: '0 5px 0 0' }}
                            />
                            {item.name}
                            <i
                              className="saf-trash"
                              style={{ cursor: 'pointer', margin: '0 0 0 5px' }}
                              onClick={() => removeFile(item.name)}
                            />{' '}
                          </Tag>
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>

            <Box pad="20px 80px 20px 20px" align="right">
              <Button
                pale
                onClick={onClose}
                color="rgba(0,0,0,0)"
                fontColor={Theme.PrimaryGrey}
                spaceRight
              >
                {' '}
                Cancel
              </Button>
              {(editMode ? messageNotificationUpdate_P : messageNotificationCreate_P) && (
                <Button
                  progress={editMode ? loadingEdit : loadingCreate}
                  disabled={editMode ? loadingEdit : loadingCreate}
                  onClick={onSubmit}
                >
                  {editMode ? 'Save Changes' : 'Create Notification'}
                </Button>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Fragment>
  );
};

export default createForm()(CreateNotificationModal);
