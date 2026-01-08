import {
  Box,
  Button,
  Datepicker,
  Grid,
  Input,
  Loader,
  Notify,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
  TextArea,
} from '@flexisaf/flexibull2';
import PageTitleComponent from 'components/PageTitleComponent';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import { createForm } from 'rc-form';
import { useEffect, useMemo, useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import ImportModal from './modals/importPlan';
import SubmitModal from './modals/submit';

import { QuillEditor } from 'components/Editor/QuilEditor';
import { Uploader } from 'components/fileUploader/Uploader';
import useCurrentTermGet from 'general-hooks/useCurrentTermGet';
import { StaffDto, TemplateField } from 'generated';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCurrentStaffSubjects } from 'redux/users/selectors';
import { EDIT_MODE } from 'utils/constants';
import { SelectOptionType } from 'utils/types';
import { getFileExtension, getUrlParam, nameOrder } from 'utils/utils';
import useOneGetLessonPlan from './hooks/useGetSinglePlam';
import {
  useLessonPlanPost,
  useLessonPlanPut,
  useSingleLessonPlanConfig,
} from './hooks/useLessonPlan.service';
import { useWeeksGetByTermId } from './lesson-plan-admin/hooks/useWeeksGet';
import ChangeReviewer from './modals/changeReviewer';
import CommentModal from './modals/commentModal';

type dynamicType = { id: number; fields?: any };

const CreateLessonPlan = (props) => {
  const { form, mode } = props;
  const {
    getFieldError,
    getFieldProps,
    validateFields,
    setFieldsValue,
    resetFields,
    setFieldsInitialValue,
  } = form;

  const history = useNavigate();
  const { id } = useParams();

  // EDIT  SECTION
  const isEditMode = mode === EDIT_MODE;

  const {
    fetchOneLessonPlan,
    loading: loadingPlan,
    lessonPlan,
  } = useOneGetLessonPlan(id ? id : ' ');

  const { loading, currentTerm } = useCurrentTermGet();
  const [dynamicRows, setDynamicRows] = useState<dynamicType[]>([{ id: new Date().valueOf() }]);

  const subject_teachers = useSelector(selectCurrentStaffSubjects);

  const [subjectList, setSubjectList] = useState<SelectOptionType[]>([]);
  const [selctedSubject, setSelectedSubject] = useState<SelectOptionType>(null);

  const [classList, setClassList] = useState<SelectOptionType[]>([]);
  const [selectedClass, setSelectedClass] = useState<SelectOptionType>(null);

  const { weeks, dataLoading } = useWeeksGetByTermId({ termId: currentTerm?.term_id });

  const { createLessonPlan, loadingCreate } = useLessonPlanPost();
  const { editLessonPlan, loadingEdit } = useLessonPlanPut();

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [openChangeReviwer, setOpenChangeReviwer] = useState(false);
  const [openImportModal, setOpenImportModal] = useState(false);
  const [openCommentModal, setOpenCommentModal] = useState(false);

  const [upload, setUpload] = useState(false);
  const [file, setFile] = useState<any>(null);
  const [fileList, setFileList] = useState<any[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState<string>('');

  const [additionalFields, setAdditionalFields] = useState<{ name: string; value: string }[]>([]);

  const isRequestChange = lessonPlan?.status === 'CHANGE_REQUESTED';
  const isInReview = lessonPlan?.status === 'IN_REVIEW';

  useEffect(() => {
    if (isEditMode) {
      setAdditionalFields(() =>
        lessonPlan?.additional_fields
          ? lessonPlan?.additional_fields?.map((item) => ({
              name: item?.name as string,
              value: item?.value as string,
            }))
          : [],
      );
    }
  }, [isEditMode, lessonPlan?.additional_fields]);

  useEffect(() => {
    const dic_list = new Map();
    const list: SelectOptionType[] = [];

    subject_teachers.forEach((item, index) => {
      const classDetail = {
        label: `${item?.class_information?.class_level?.name} - ${item?.class_information?.arm?.name}`,
        value: item?.class_information?.class_level?.id,
        extra: {
          armId: item?.class_information?.arm?.id,
          classLevelId: item?.class_information?.class_level?.id,
        },
      };

      const subjectId = item?.subject_id;
      if (dic_list.has(subjectId)) {
        // Update location in the list array using dic_list index
        const subjectListIndex = dic_list.get(subjectId);
        list[subjectListIndex]?.extra?.classList?.push(classDetail);
      } else {
        dic_list.set(subjectId, dic_list.size);
        list.push({
          value: subjectId,
          label: `${item?.subject_name} (${item.subject_code})`,
          extra: {
            classList: [classDetail],
          },
        });
      }
    });
    setSubjectList([...list]);
  }, [subject_teachers]);

  useEffect(() => {
    if (isEditMode) {
      fetchOneLessonPlan();
    }
  }, [fetchOneLessonPlan, id, isEditMode, mode]);

  const { fetchSingleLessonPlanConfig, loadingLessonPlan, lessonPlanConfig } =
    useSingleLessonPlanConfig();

  useEffect(() => {
    if (isEditMode && lessonPlan?.class_level?.class_level_id) {
      fetchSingleLessonPlanConfig(lessonPlan?.class_level?.class_level_id); // Fetch lesson plan config,
    }
  }, [fetchSingleLessonPlanConfig, isEditMode, lessonPlan?.class_level?.class_level_id]);

  useEffect(() => {
    if (isEditMode) {
      // Udpate tags selected
      setTags(lessonPlan?.tags ? [...lessonPlan?.tags] : []);
      // Dynamic rows with previous count
      const newValues = {};
      const newDynamicRow =
        lessonPlan?.content_rows?.map((elem, index) => {
          const newObj = {};
          elem?.field_data?.forEach((item) => {
            const content_id = `${item?.name}_${index}`;
            newObj[content_id] = item.value;
            newValues[content_id] = item.value;
          });

          return { id: index, fields: newObj };
        }) ?? [];

      if (newDynamicRow?.length > 0) {
        setDynamicRows([...newDynamicRow]);
      }
    }
  }, [isEditMode, lessonPlan?.content_rows, lessonPlan?.tags]);

  const handleSubjectSelect = (elem: SelectOptionType) => {
    setSelectedSubject(elem);
    setClassList(elem?.extra?.classList);
    setSelectedClass(null);
  };

  const handleClassSelect = (elem: SelectOptionType) => {
    setSelectedClass(elem);
    fetchSingleLessonPlanConfig(elem?.value);
  };

  const handleOnEditorValueChange = (field: { name: string; value: string }) => {
    const isFieldSet = additionalFields?.findIndex((item) => item.name === field.name) > -1;

    if (isFieldSet) {
      const newFields = additionalFields?.map((item) => {
        if (item.name === field.name) {
          return field;
        }
        return item;
      });
      setAdditionalFields(newFields);
    } else {
      setAdditionalFields([...additionalFields, field]);
    }
  };

  const validateTinymceInputRequired = ({ templateField }: { templateField: TemplateField[] }) => {
    return new Promise<boolean>((resolve) => {
      let status = true;

      templateField.forEach((item) => {
        const fieldInput = additionalFields?.find((field) => field?.name === item?.name);
        if (item?.required) {
          const valueCheck = fieldInput ? fieldInput?.value !== '' : false;
          if (!valueCheck) {
            Notify(`${item.name} is required`, { status: 'error' });
            status = false;
          }
        }
      });

      resolve(status);
    });
  };

  const onAddDynamicRow = () => {
    const now = new Date();
    setDynamicRows([...dynamicRows, { id: now.valueOf() }]);
  };

  const onRemoveDyanmicRow = (rowId) => {
    const newList = dynamicRows.filter((row) => row.id !== rowId);
    setDynamicRows(newList);
  };

  // function to turn email to tags
  const handleTagKeyDown = (event, isBlur = false) => {
    const addTag = () => {
      const value = tagInput?.trim();
      if (value?.length) {
        const tagsCopy = [...tags];
        if (!tagsCopy.includes(tagInput)) {
          tagsCopy.push(tagInput);
          setTags(tagsCopy);
          setTagInput('');
        }
        event.preventDefault();
      } else {
        if (isBlur) {
          setTagInput('');
          return;
        }
        // setErrors((err) => ({ ...err, recipientEmails: 'invalid email' }));
      }
    };

    if (!tagInput) return;

    if (isBlur) {
      addTag();
      return;
    }

    switch (event.key) {
      case 'Enter':
      case 'Tab':
      case ' ':
        addTag();
        return;
      default:
        return;
    }
  };

  const handleFileUpload = (file) => {
    const isLt2M = file.size / 1024 / 1024 < 2.5;
    if (!isLt2M) {
      Notify('File must be smaller than 2.5MB!', { status: 'info' });
      return;
    }
    setFileList((prev) => [file, ...prev]);
  };
  const removeFile = (name) => {
    const newList = fileList?.filter((item) => item?.name !== name);
    setFileList(newList);
  };

  const additional_fields =
    useMemo(
      () => lessonPlanConfig?.additional_fields?.sort((a, b) => a.order! - b.order!),
      [lessonPlanConfig],
    ) ?? [];
  const content_columns =
    useMemo(
      () => lessonPlanConfig?.content_columns?.sort((a, b) => a.order! - b.order!),
      [lessonPlanConfig],
    ) ?? [];

  const onOpenSubmitModal = () => {
    validateFields(async (error) => {
      if (!error) {
        const isAdditionalFieldsValid = await validateTinymceInputRequired({
          templateField: additional_fields,
        });

        if (!isAdditionalFieldsValid) return;
        onOpen();
      } else {
        Notify(`Enter all required fields`, {
          status: 'info',
          position: 'top-right',
        });
      }
    });
  };

  const onSubmit = async (approver_id: StaffDto | null) => {
    validateFields(async (error, values) => {
      const isAdditionalFieldsValid = await validateTinymceInputRequired({
        templateField: additional_fields,
      });

      if (!isAdditionalFieldsValid) return;

      if (!error) {
        const additionFields = additional_fields.map((item) => {
          const fieldData = additionalFields?.find((field) => field.name === item.name);
          return {
            name: item?.name,
            value: fieldData?.value as string,
            required: item?.required,
            order: item?.order,
            type: item?.type,
          };
        });

        const contentFields = dynamicRows?.map((row, rowIndex) => {
          return {
            order: rowIndex,
            fields: content_columns?.map((content) => {
              const content_id = `${content?.name}_${row?.id}`;
              return {
                name: content?.name,
                value: content_id ? values[content_id] : '',
                required: content?.required,
                order: content?.order,
                type: content?.type,
              };
            }),
          };
        });

        const payload = {
          tags: tags,
          approver_id: null as any,
          is_draft: true,

          class_level_id: selectedClass?.value,
          arm_id: selectedClass?.extra?.armId,
          subject_id: selctedSubject?.value,

          term_id: values?.term_id.value,
          lesson_date: values?.lesson_date
            ? moment(values?.lesson_date).utc().format('YYYY-MM-DDTHH:mm:ss')
            : '',
          week_id: values?.week_id.value,
          topic: values?.topic,
          sub_topic: values?.sub_topic,
          period: values?.period,
          duration: values?.duration ? Number(values?.duration) : 0,
        };

        if (additionFields?.length > 0) {
          payload['additional_fields'] = additionFields;
        } else {
          payload['additional_fields'] = [];
        }
        if (content_columns?.length > 0) {
          payload['content_data'] = contentFields;
        } else {
          payload['content_data'] = [];
        }

        if (approver_id) {
          payload['approver_id'] = approver_id?.id;
          payload['is_draft'] = false;
        }

        const payloadBlob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
        const payloadForm = new FormData();
        payloadForm.append('lesson-plan', payloadBlob);

        if (upload && fileList?.length > 0) {
          fileList.map((item) => {
            payloadForm.append('files', item?.file, item?.name);
          });
        }

        if (isEditMode) {
          onEdit({ payload, approver_id });
        } else {
          onCreate({ payload: payloadForm, approver_id });
        }
      }
    });
  };

  const onCreate = async ({ payload, approver_id }) => {
    const { success, response } = await createLessonPlan(payload);
    if (success) {
      // Redirect user to lesson plan review page
      onClose();
      if (approver_id) {
        Notify(`Lesson plan has been successfully submitted`, {
          status: 'success',
          position: 'top-right',
        });
        history(`/lesson-plan/view/${response?.id}?activeTab=2`);
      } else {
        Notify(`Lesson plan has been saved as draft`, {
          status: 'success',
          position: 'top-right',
        });
        history(`/lesson-plan?activeTab=2`);
      }
    }
  };

  const onEdit = async ({ payload, approver_id }) => {
    const editPayload = {
      id: lessonPlan?.id,
      week: lessonPlan?.week,
      subject: lessonPlan?.subject,
      class_level: lessonPlan?.class_level,
      arm: lessonPlan?.arm,
      approver: approver_id ? approver_id : lessonPlan?.approver,
      creator: lessonPlan?.creator,
      last_reviewed: lessonPlan?.last_reviewed,
      date_submitted: lessonPlan?.date_submitted
        ? lessonPlan?.date_submitted
        : approver_id
        ? moment().utc().format('YYYY-MM-DDTHH:mm:ss')
        : null,
      content_urls: lessonPlan?.content_urls,
      comments: lessonPlan?.comments,
      status: lessonPlan?.status === 'DRAFT' && approver_id ? 'IN_REVIEW' : 'DRAFT',
      date_created: lessonPlan?.date_created,

      lesson_date: payload?.lesson_date,
      topic: payload?.topic,
      sub_topic: payload?.sub_topic,
      period: payload?.period,
      duration: payload?.duration,
      tags: tags,

      additional_fields: payload?.additional_fields,
      content_rows: payload?.content_data?.map((item) => ({ field_data: item.fields })) ?? [],
    };

    if (lessonPlan?.status === 'CHANGE_REQUESTED' || lessonPlan?.status === 'IN_REVIEW') {
      editPayload['status'] = 'IN_REVIEW';
    }

    const payloadBlob = new Blob([JSON.stringify(editPayload)], { type: 'application/json' });
    const payloadForm = new FormData();
    payloadForm.append('lesson-plan', payloadBlob);

    if (upload && fileList?.length > 0) {
      fileList.map((item) => {
        payloadForm.append('files', item?.file, item?.name);
      });
    }

    const { success, response } = await editLessonPlan(payloadForm);
    if (success) {
      // Redirect user to lesson plan review page
      onClose();
      if (editPayload?.approver) {
        Notify(`Lesson plan has been successfully submitted`, {
          status: 'success',
          position: 'top-right',
        });
        history(`/lesson-plan/view/${response?.id}?activeTab=2`);
      } else {
        Notify(`Lesson plan has been saved as draft`, {
          status: 'success',
          position: 'top-right',
        });
        history(`/lesson-plan?activeTab=2`);
      }
    }
  };

  const fromActiveTab = getUrlParam('activeTab');

  return (
    <>
      <Box pad={padding}>
        <PageTitleComponent title={`${isEditMode ? `Edit` : `Create`} Lesson Plan`} />
        <BreadCrumbs
          links={[{ path: `/lesson-plan?activeTab=${fromActiveTab}`, text: 'Lesson Plan' }]}
          last={isEditMode ? 'Edit' : 'Create'}
        />

        {isEditMode && isRequestChange ? (
          <Box
            margin="10px 0"
            pad="20px"
            background={`${Theme.PrimaryOrange}30`}
            border={`5px solid ${Theme.PrimaryOrange}`}
          >
            <Text>Changes Are Requested by {nameOrder({ data: lessonPlan?.approver })}</Text>
            <br />
            <Button pale onClick={() => setOpenCommentModal(true)}>
              View Comments
            </Button>
          </Box>
        ) : null}

        <Box pad="50px 30px 40px 30px" style={{ backgroundColor: '#FAFAFA' }}>
          <Grid
            default="minmax(auto, 400px) auto max-content max-content"
            md="minmax(auto, 300px) auto max-content max-content"
            sm="1fr"
          >
            <Box display="flex" style={{ gap: '10px' }}>
              <Box>
                <Select
                  label="Subject"
                  placeholder="Select Subject"
                  spaceBottom
                  options={subjectList}
                  value={selctedSubject}
                  disable={isEditMode ? true : false}
                  {...getFieldProps('subject', {
                    initialValue: isEditMode
                      ? {
                          label: `${lessonPlan?.subject?.subject_name}`,
                          value: lessonPlan?.subject?.id,
                        }
                      : null,
                    rules: [{ required: true }],
                    onChange: (e) => handleSubjectSelect(e),
                  })}
                />
              </Box>
              <Box>
                <Select
                  label="Class"
                  placeholder="Select Class"
                  options={classList}
                  value={selectedClass}
                  disable={isEditMode ? true : false}
                  error={getFieldError('class') ? 'class is required' : null}
                  {...getFieldProps('class', {
                    initialValue: isEditMode
                      ? {
                          label: `${lessonPlan?.class_level?.name} - ${lessonPlan?.arm?.name}`,
                          value: lessonPlan?.arm?.id,
                        }
                      : null,
                    rules: [{ required: true }],
                    onChange: (elem) => handleClassSelect(elem),
                  })}
                  spaceLeft
                />
              </Box>

              <div />

              {/* <Button
                height={33}
                spaceRight
                loading={loadingCreate}
                disabled={loadingCreate}
                onClick={() => onSubmit(null)}
              >
                {isRequestChange ? 'Submit' : 'Save'} Changes
              </Button>
              <div /> */}
            </Box>
            <Box />

            <Box>
              <>
                {/* <Button
                  spaceLeft
                  spaceRight
                  color={Theme.PrimaryYellow}
                  fontColor={Theme.PrimaryFontColor}
                  onClick={() => setOpenImportModal(true)}
                  iconLeft={
                    <i
                      className="saf-import-1"
                      style={{ fontSize: '15px', position: 'initial' }}
                    ></i>
                  }
                >
                  Import lesson plan
                </Button> */}

                {isEditMode && (isRequestChange || isInReview) && (
                  <>
                    <Button
                      spaceLeft
                      spaceRight
                      onClick={() => setOpenChangeReviwer(true)}
                      color={Theme.PrimaryYellow}
                    >
                      Change Reviewer
                    </Button>
                  </>
                )}
                <Button
                  spaceLeft
                  spaceRight
                  progress={loadingCreate}
                  onClick={() => onSubmit(null)}
                  color={Theme.PrimaryBlue}
                >
                  {isEditMode ? 'Submit Changes' : 'Save as Draft'}
                </Button>
                {!isRequestChange && !isEditMode && (
                  <Button spaceRight color={Theme.PrimaryGreen} onClick={onOpenSubmitModal}>
                    Submit lesson plan
                  </Button>
                )}
              </>
            </Box>
          </Grid>
        </Box>

        {loadingLessonPlan || loadingPlan ? (
          <>
            <Box pad="50px 0">
              <Loader color={Theme.PrimaryColor} section />
            </Box>
          </>
        ) : (
          <>
            {lessonPlanConfig?.id ? (
              <>
                <Box pad="40px 40px">
                  <Spacer space={50} />
                  <Grid default="minmax(auto, 300px)  minmax(auto, 300px)" sm="1fr">
                    <Select
                      block
                      label="session"
                      placeholder="Select Session"
                      disable={true}
                      spaceBottom
                      options={[]}
                      error={getFieldError('session') ? 'Session is required' : null}
                      {...getFieldProps('session', {
                        initialValue: {
                          label: currentTerm?.session?.name,
                          value: currentTerm?.session?.id,
                        },
                        rules: [{ required: true }],
                      })}
                    />
                    <Select
                      block
                      label="Term"
                      placeholder="Select Term"
                      spaceBottom
                      options={[]}
                      disable={true}
                      error={getFieldError('term_id') ? 'Session is required' : null}
                      {...getFieldProps('term_id', {
                        initialValue: {
                          label: currentTerm?.school_term_definition?.name,
                          value: currentTerm?.term_id,
                        },
                        rules: [{ required: true }],
                      })}
                    />

                    <Select
                      block
                      label="Week"
                      placeholder="Select Week"
                      spaceBottom
                      disable={isEditMode ? true : false}
                      isLoading={dataLoading}
                      options={weeks?.map((item) => ({ label: item.name, value: item.id })) ?? []}
                      error={getFieldError('week_id') ? 'Session is required' : null}
                      {...getFieldProps('week_id', {
                        initialValue: isEditMode
                          ? { label: lessonPlan?.week?.name, value: lessonPlan?.week?.id }
                          : null,
                        rules: [{ required: true }],
                      })}
                    />
                    <Datepicker
                      width="100%"
                      label="Date"
                      spaceBottom
                      error={getFieldError('lesson_date') ? 'Lesson Date is required' : null}
                      {...getFieldProps('lesson_date', {
                        initialValue: isEditMode ? lessonPlan?.lesson_date : null,
                        rules: [{ required: true }],
                      })}
                    />
                  </Grid>
                  <Grid default="minmax(auto, 610px)" sm="1fr">
                    <Input
                      placeholder="enter topic"
                      label="Topic"
                      width="100%"
                      spaceTop
                      spaceBottom
                      error={getFieldError('topic') ? 'Topic is required' : null}
                      {...getFieldProps('topic', {
                        initialValue: isEditMode ? lessonPlan?.topic : null,
                        rules: [{ required: true }],
                      })}
                    />
                    <Input
                      placeholder="enter sub-topic"
                      label="Sub-Topic"
                      width="100%"
                      spaceBottom
                      error={getFieldError('sub_topic') ? 'Sub topic is required' : null}
                      {...getFieldProps('sub_topic', {
                        initialValue: isEditMode ? lessonPlan?.sub_topic : null,
                        rules: [{ required: true }],
                      })}
                    />
                  </Grid>
                  <Grid
                    default="minmax(auto, 300px)  minmax(auto, 300px) minmax(auto, 300px)"
                    sm="1fr"
                  >
                    <Input
                      placeholder="enter period"
                      label="Period"
                      spaceTop
                      error={getFieldError('period') ? 'Period is required' : null}
                      {...getFieldProps('period', {
                        initialValue: isEditMode ? lessonPlan?.period : null,
                        rules: [{ required: true }],
                      })}
                    />
                    <Input
                      placeholder="enter duration"
                      label="Duration (mins)"
                      type="number"
                      spaceTop
                      error={getFieldError('duration') ? 'Duration is required' : null}
                      {...getFieldProps('duration', {
                        initialValue: isEditMode ? lessonPlan?.duration : null,
                        rules: [{ required: true }],
                      })}
                    />
                  </Grid>

                  <Spacer space={50} />
                  <Grid default="minmax(auto, 610px)" sm="1fr">
                    <Select
                      creatable
                      components={{
                        DropdownIndicator: null,
                      }}
                      inputValue={tagInput}
                      isClearable
                      isMulti
                      label={'KEY VOCABULARY/TAGS'}
                      menuIsOpen={false}
                      onChange={(_, action) => {
                        if (action?.action === 'remove-value') {
                          setTags((e) => e.filter((a) => a !== action.removedValue.value));
                        }
                      }}
                      onInputChange={setTagInput}
                      onKeyDown={handleTagKeyDown}
                      onBlur={(ev) => handleTagKeyDown(ev, true)}
                      value={tags.map((a) => ({ label: a, value: a }))}
                      placeholder={'Maths'}
                      spaceTop="30px"
                      style={{ width: '100%' }}
                    />
                  </Grid>
                </Box>

                <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />
                <Box pad="40px">
                  <Text uppercase block>
                    Additional Content
                  </Text>
                  <Grid default="minmax(auto, 610px)" sm="1fr">
                    {additional_fields?.map((item, index) => {
                      let initialValue = '';

                      if (isEditMode) {
                        lessonPlan?.additional_fields?.forEach((field) => {
                          if (field?.name === item.name) {
                            initialValue = field?.value as string;
                          }
                        });
                      }

                      const field = additionalFields?.find((field) => field.name === item?.name);

                      return (
                        <Box pad="10px 0" key={item?.name}>
                          <Text block bold style={{ padding: '10px 0' }}>
                            {item?.name}
                          </Text>

                          <QuillEditor
                            modules={{ toolbar: false }}
                            value={field?.value ? field?.value : initialValue}
                            onChange={(newValue) =>
                              handleOnEditorValueChange({
                                name: item?.name as string,
                                value: newValue,
                              })
                            }
                          />
                        </Box>
                      );
                    })}
                  </Grid>
                </Box>
                {content_columns?.length > 0 ? (
                  <>
                    <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />
                    <Box pad="40px 40px">
                      <Text uppercase block>
                        LESSON PLAN CONTENT
                      </Text>
                      <Spacer space={20} />
                      <Table naked hasShadow striped="13px 20px">
                        <table>
                          <thead>
                            <tr>
                              {content_columns?.map((item, index) => (
                                <th key={index}>{item?.name}</th>
                              ))}
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {dynamicRows?.map((row, rowIndex) => {
                              return (
                                <tr key={rowIndex}>
                                  {content_columns?.map((content, content_index) => {
                                    const content_id = `${content?.name}_${row?.id}`;
                                    const initialValue =
                                      isEditMode && row?.fields ? row?.fields[content_id] : null;
                                    return (
                                      <td key={content_index} style={{ padding: '2.5px' }}>
                                        <TextArea
                                          block
                                          placeholder={`Enter ${content?.name}...`}
                                          error={getFieldError(content_id) ? ` ` : null}
                                          {...getFieldProps(`${content_id}`, {
                                            initialValue,
                                            rules: [{ required: true }],
                                          })}
                                        />
                                      </td>
                                    );
                                  })}
                                  <td style={{ padding: '2.5px' }}>
                                    {rowIndex !== 0 && (
                                      <Button
                                        height={33}
                                        color={Theme.PrimaryRed}
                                        onClick={() => onRemoveDyanmicRow(row?.id)}
                                        pale
                                      >
                                        <i className="saf-trash" />
                                      </Button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </Table>
                      <Button
                        height={33}
                        onClick={() => onAddDynamicRow()}
                        color={Theme.PrimaryFontColor}
                      >
                        + Add new row
                      </Button>
                    </Box>
                  </>
                ) : null}

                <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />

                {isEditMode || upload ? (
                  <Box pad="20px 40px">
                    <Text uppercase block>
                      UPLOAD CONTENT
                    </Text>
                  </Box>
                ) : null}

                {isEditMode ? (
                  <Box pad="0 20px">
                    {lessonPlan?.content_urls?.length ? (
                      <Grid default="repeat(5, 1fr)" sm="1fr">
                        {lessonPlan?.content_urls?.map((document, index) => {
                          return (
                            <Box
                              key={index}
                              align="center"
                              style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                            >
                              <a href={document} download>
                                <Button pale>
                                  <i className="saf-import" />{' '}
                                  {`File-${index + 1}${getFileExtension(document)}`}{' '}
                                </Button>
                              </a>
                            </Box>
                          );
                        })}
                      </Grid>
                    ) : (
                      <Box align="left">
                        <Text size={Theme.H3} color={Theme.PrimaryGrey}>
                          {' '}
                          <span className="saf-folder-open" />{' '}
                        </Text>
                        <Text uppercase size={Theme.H6} color={Theme.PrimaryGrey}>
                          {' '}
                          No content Uploaded{' '}
                        </Text>
                      </Box>
                    )}
                  </Box>
                ) : null}

                <Box pad="40px 40px">
                  {upload ? (
                    <>
                      <Button
                        onClick={() => {
                          setUpload(false);
                          setFile(null);
                        }}
                        pale
                        iconLeft={<i className="saf-minus-cirlce"></i>}
                      >
                        Remove content upload
                      </Button>
                      <Spacer space={20} />
                      <Box pad="10px 150px">
                        <Uploader
                          height="80px"
                          multiple={true}
                          callBack={handleFileUpload}
                          types={[
                            'image/png',
                            'image/jpeg',
                            'application/pdf',
                            'application/msword',
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                          ]}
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
                    </>
                  ) : (
                    <>
                      <Button
                        onClick={() => setUpload(true)}
                        pale
                        iconLeft={<i className="saf-add"></i>}
                      >
                        Add content upload
                      </Button>
                    </>
                  )}
                </Box>

                <Box pad="40px 40px" display="flex">
                  <Button
                    spaceLeft
                    spaceRight
                    loading={loadingCreate}
                    disabled={loadingCreate}
                    onClick={() => onSubmit(null)}
                    margin="0 auto"
                    color={Theme.PrimaryGrey}
                    style={{ margin: '0 auto' }}
                  >
                    {isRequestChange || isInReview ? 'Submit Changes' : 'Save as Draft'}
                  </Button>
                  {!isRequestChange && !isInReview && (
                    <Button
                      style={{ margin: '0 auto' }}
                      spaceLeft
                      spaceRight
                      onClick={onOpenSubmitModal}
                    >
                      Submit lesson plan
                    </Button>
                  )}
                </Box>
              </>
            ) : null}
          </>
        )}
      </Box>

      <SubmitModal
        title="Submit"
        open={isOpen}
        close={() => onClose()}
        createAction={(aprrover_id) => onSubmit(aprrover_id)}
        loading={loadingCreate}
        reviewList={lessonPlanConfig?.reviewers}
      />

      <ChangeReviewer
        open={openChangeReviwer}
        close={() => setOpenChangeReviwer(false)}
        reviewList={lessonPlanConfig?.reviewers}
        lessonPlanId={lessonPlan?.id}
      />

      <ImportModal
        title="Submit"
        open={openImportModal}
        onClose={() => setOpenImportModal(false)}
      />

      <CommentModal
        open={openCommentModal}
        lessongPlan={lessonPlan}
        close={() => setOpenCommentModal(false)}
        onCommentSaved={() => {
          history(`/lesson-plan/view/${lessonPlan?.id}?activeTab=2`);
        }}
        comments={lessonPlan?.comments ?? []}
      />
    </>
  );
};

export default createForm()(CreateLessonPlan);
