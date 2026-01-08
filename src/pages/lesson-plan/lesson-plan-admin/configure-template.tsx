import {
  Avatar,
  Box,
  Button,
  Datepicker,
  Grid,
  Input,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import PageTitleComponent from 'components/PageTitleComponent';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import qs from 'query-string';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SelectOptionType } from 'utils/types';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import { getUrlParam, nameOrder } from 'utils/utils';
import useCreateConfigTemplate from './hooks/useCreateConfigTemplate';

import { EditLessonPlanTemplateRequest, LessonPlanTemplateRequest } from 'generated';
import { useAllStaffGet } from '../hooks/useLessonPlan.service';
import CustomizeTable from './modals/customize_table';

const required_fields = [
  'SESSION',
  'TERM',
  'WEEK',
  'DATE',
  'TOPIC',
  'SUB-TOPIC',
  'PERIOD',
  'DURATION',
];

const ConfigureTemplate = () => {
  const location = useLocation();

  const { state, search } = location;
  const { id } = qs.parse(search);

  const padding = useBreakpointValue({ base: '30px 20px', md: '30px 36px' });
  const width = useBreakpointValue({ base: '90%', md: '60vw' });

  const editing = id ? true : false;

  const { loadingClassLevels, classLevels } = useClassLevelsFetch();
  const { loading, createConfigTemplate, editConfigTemplate } = useCreateConfigTemplate();

  const { staffContent, setSearchText, loadingStaff } = useAllStaffGet({});

  const [selectedLevels, setSelectedLevels] = useState<SelectOptionType[]>(
    editing && state?.class_level_dtos?.length
      ? state?.class_level_dtos?.map((item) => ({
          label: item?.short_name,
          value: item?.id,
          extra: item,
        }))
      : [],
  );
  const [templateName, setTemplateName] = useState<string>(editing ? state.name : '');
  const [additionalFields, setAdditionalFields] = useState<Record<string, any>[]>(
    editing && state?.additional_fields?.length
      ? state?.additional_fields?.map((item) => {
          return { id: item.order++, name: item.name };
        })
      : [
          {
            id: 1,
          },
        ],
  );
  const [contentColumns, setcontentColumns] = useState<{ name: string; key: string }[]>(
    editing && state?.content_columns?.length
      ? state?.content_columns?.map((item) => {
          return { name: item.name };
        })
      : [],
  );

  const [customizeModal, setCustomizeModal] = useState<boolean>(false);
  const [reviewerOptions, setReviewerOptions] = useState<SelectOptionType[]>(
    editing && state?.reviewers?.length
      ? state?.reviewers?.map((item) => ({
          label: nameOrder({ data: item }),
          value: item?.id,
          extra: item,
        }))
      : [],
  );

  const handleAddClick = () => {
    setAdditionalFields([
      ...additionalFields,
      {
        id: additionalFields[additionalFields.length - 1].id + 1,
      },
    ]);
  };

  const handleRemoveClick = (index) => {
    const list = [...additionalFields];
    list.splice(index, 1);
    setAdditionalFields(list);
  };

  const handleAdditionField = (e, index, id) => {
    e.stopPropagation();
    const filteredRenderItem = additionalFields.filter((item) => {
      return item.id === id;
    })[0];

    filteredRenderItem.name = e.target.value;

    additionalFields.splice(index, 1, filteredRenderItem);
    setAdditionalFields(additionalFields);
  };

  const handleLevelSelect = (e) => {
    if (e && e[0]) {
      setSelectedLevels(e);
    }
    if (e === null) {
      setSelectedLevels([]);
    }
  };

  const handleReviewerSelect = (e) => {
    if (e && e[0]) {
      setReviewerOptions(e);
    }
    if (e === null) {
      setReviewerOptions([]);
    }
  };

  const handleReviewerRemove = (item: SelectOptionType) => {
    setReviewerOptions(reviewerOptions?.filter((r) => r?.value !== item?.value));
  };

  const onSearchStaff = (e) => {
    const searchKey = e?.target?.value;
    if (searchKey) {
      setSearchText(searchKey);
    }
  };

  const handleSubmit = () => {
    const payload = {
      active: false,
      name: templateName,
      class_level_ids: selectedLevels?.map((level) => level?.value) ?? [],
      required_fields:
        required_fields?.map((field, index) => {
          return {
            name: field,
            order: index,
            required: true,
            type: 'string',
          };
        }) ?? [],
      additional_fields:
        additionalFields
          ?.filter((field) => field.name)
          ?.map((field, index) => {
            return {
              name: field.name,
              order: index,
              required: false,
              type: 'string',
            };
          }) ?? [],
      content_columns:
        contentColumns?.map((field, index) => {
          return {
            name: field.name,
            order: index,
            required: false,
            type: 'string',
          };
        }) ?? [],
    };

    if (editing) {
      payload['id'] = state?.id;
      payload['reviewers'] = reviewerOptions?.map((item) => item?.value);
      editConfigTemplate(payload as EditLessonPlanTemplateRequest);
    } else {
      payload['reviewer_ids'] = reviewerOptions?.map((item) => item?.value);
      createConfigTemplate(payload as LessonPlanTemplateRequest);
    }
  };

  const fromActiveTab = getUrlParam('activeTab');

  return (
    <Box pad={padding}>
      <PageTitleComponent title="Configure Lesson Plan Template" />
      <BreadCrumbs
        links={[{ path: `/lesson-plan?activeTab=${fromActiveTab}`, text: 'Lesson Plan' }]}
        last="Configuration"
      />

      <Box
        className="first_section"
        pad="50px 30px 40px 30px"
        style={{ backgroundColor: '#FAFAFA' }}
      >
        <Grid
          default="minmax(auto, 300px)  minmax(auto, 250px) auto max-content max-content"
          md="minmax(auto, 300px)  minmax(auto, 300px) auto max-content max-content"
          sm="1fr"
        >
          <Box>
            <Input
              placeholder="enter template name"
              label="Template Name"
              width={width === '90%' ? '100%' : '300px'}
              required
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
            />
          </Box>
          <Box>
            <Select
              block
              label="Level"
              placeholder="Select Level"
              isMulti
              options={classLevels.map((level) => ({
                label: level?.short_name,
                value: level?.id,
              }))}
              value={selectedLevels}
              onChange={(e) => handleLevelSelect(e)}
            />
          </Box>
          <Box />

          <Box>
            <Button
              disabled={!templateName || !selectedLevels?.length || !reviewerOptions?.length}
              onClick={handleSubmit}
              progress={loading}
              style={{ marginRight: '10px' }}
              className="firth_section"
            >
              {' '}
              Save template
            </Button>
          </Box>
        </Grid>
      </Box>

      <Box pad="40px 40px">
        <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '600' }}>
          DEFAULT FIELDS - BASIC DETAILS
        </Text>
        <Spacer space={50} />
        <div className="second_section">
          <Grid default="minmax(auto, 300px)  minmax(auto, 300px)" sm="1fr">
            <Select
              block
              label="session"
              placeholder="----"
              spaceBottom
              disable
              options={[
                { label: '2022/2023', value: '2023' },
                { label: '2021/2022', value: '2022' },
              ]}
            />
            <Select
              block
              label="Term"
              placeholder="----"
              spaceBottom
              disable
              options={[
                { label: 'First  Term', value: 'FIRST' },
                { label: 'Second Term', value: 'SECOND' },
              ]}
            />

            <Select
              block
              label="Week"
              placeholder="----"
              spaceBottom
              disable
              options={[
                { label: 'First  Week', value: 'FIRST' },
                { label: 'Second Week', value: 'SECOND' },
              ]}
            />
            <Datepicker width="100%" label="Date" spaceBottom disabled />
          </Grid>
          <Grid default="minmax(auto, 610px)" sm="1fr">
            <Input placeholder="" label="Topic" width="100%" spaceTop spaceBottom disabled />
            <Input placeholder="" label="Sub-Topic" width="100%" spaceBottom disabled />
          </Grid>
          <Grid default="minmax(auto, 300px)  minmax(auto, 300px)" sm="1fr">
            <Input placeholder="----" label="Period" spaceTop disabled />
            <Input placeholder="----" label="Duration" spaceTop disabled />
          </Grid>
        </div>
      </Box>

      <Box pad="40px 40px">
        <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '600' }}>
          REVIEWER's OPTIONS
        </Text>
        <Spacer space={50} />
        <div className="second_section">
          <Box pad="10px 0">
            <Select
              label={`Reviewer ${
                reviewerOptions?.length > 0 ? `(${reviewerOptions?.length ?? 0})` : null
              }`}
              block
              isMulti
              placeholder="Select Reviewer"
              isSearchable
              isClearable
              isLoading={loadingStaff}
              onKeyDown={(e) => onSearchStaff(e)}
              options={staffContent?.map((item) => ({
                label: nameOrder({ data: item }),
                value: item.id,
                extra: item,
              }))}
              value={reviewerOptions}
              onChange={(e) => handleReviewerSelect(e)}
              style={{ maxWidth: '500px' }}
            />
          </Box>

          <Grid default="repeat(4, 1fr)">
            {reviewerOptions?.map((staff, index) => {
              return (
                <Box
                  display="flex"
                  key={index}
                  pad="10px"
                  borderRadius="3px"
                  background={'#faf8f9'}
                  style={{ alignItems: 'center', borderRadius: '5px' }}
                >
                  <Avatar
                    size="20px"
                    round
                    src={
                      staff?.extra?.profile_pic ??
                      'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                    }
                    name={nameOrder({ data: staff?.extra })}
                  />
                  <Box style={{ marginLeft: '10px' }}>
                    <Text block>{nameOrder({ data: staff?.extra })}</Text>
                    <Text color={Theme.PrimaryGrey}>{staff?.extra?.staff_id}</Text>
                  </Box>
                  <i
                    className="saf-close-square"
                    style={{
                      color: Theme.PrimaryRed,
                      margin: 'auto 0 auto auto',
                      cursor: 'pointer',
                    }}
                    onClick={() => handleReviewerRemove(staff)}
                  />
                </Box>
              );
            })}
          </Grid>
        </div>
      </Box>

      <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />

      <Box pad="40px 40px">
        <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '600' }}>
          LESSON PLAN CONTENT FIELDS
        </Text>
        <Spacer space={50} />
        <div className="third_section">
          {additionalFields?.map((item, index) => (
            <Grid default="minmax(auto, 500px) auto" sm="80% 20%" key={index}>
              <Input
                name={`additionalField${index}`}
                placeholder="Add additional field"
                width="100%"
                spaceBottom
                defaultValue={item.name}
                onChange={(e) => handleAdditionField(e, index, item.id)}
              />
              {item.id !== 1 ? (
                <span
                  onClick={() => handleRemoveClick(index)}
                  style={{
                    color: '#FFF',
                    background: '#ED5485',
                    borderColor: '#ED5485',
                    fontSize: '23px',
                    width: '42px',
                    height: '42px',
                    textAlign: 'center',
                    padding: '5px 0',
                    cursor: 'pointer',
                    borderRadius: Theme.PrimaryRadius,
                  }}
                >
                  <i className="saf-trash" />
                </span>
              ) : null}
            </Grid>
          ))}
          <Button height={33} onClick={handleAddClick} color={Theme.PrimaryFontColor}>
            + Add Field
          </Button>
        </div>
      </Box>

      <Box style={{ borderBottom: '1px dashed #d1d1d1' }} />

      <Box pad="40px 40px">
        <Text uppercase block size={Theme.Paragraph} style={{ fontWeight: '600' }}>
          LESSON PLAN CONTENT COLUMNS
        </Text>
        <Spacer space={50} />
        <Box className="forth_section" pad="50px 10px 10px" style={{ backgroundColor: '#fff' }}>
          {contentColumns?.length < 1 ? null : (
            <Grid style={{ direction: 'rtl' }}>
              <Button onClick={() => setCustomizeModal(true)} height={33} pale alignRight>
                + Add table customisation
              </Button>
            </Grid>
          )}
          {contentColumns?.length ? (
            <Table cellPad="12px 15px">
              <table>
                <thead>
                  <tr>
                    {contentColumns?.map((item) => (
                      <th key={item?.key}>{item.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {contentColumns?.map((item) => (
                      <td key={item?.key}>{item.name}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </Table>
          ) : (
            <Box pad="33px 40px" align="center">
              <Text size={Theme.H4}>
                <span className="saf-grid-edit" />
              </Text>
              <Spacer />
              <Text>Add colums from table customisation</Text>
              <Spacer />
              <Button onClick={() => setCustomizeModal(true)} height={33} pale alignRight>
                + Add table customisation
              </Button>
            </Box>
          )}
        </Box>
      </Box>
      <CustomizeTable
        setcontentColumns={setcontentColumns}
        contentColumns={contentColumns}
        open={customizeModal}
        close={() => setCustomizeModal(false)}
      />
    </Box>
  );
};

export default ConfigureTemplate;
