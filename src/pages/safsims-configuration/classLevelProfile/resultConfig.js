import {
  Box,
  Button,
  DropDown,
  EmptyState,
  Grid,
  Loader,
  Notify,
  Select,
  Spacer,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Badge } from 'components/Badge';
import BannerCard from 'components/BannerCard';
import { Theme } from 'config/theme';
import useAllTermsGet from 'general-hooks/term-hooks/useAllTermsGet';
import { transparentize } from 'polished';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import useClassLevelGet from '../../../general-hooks/useClassLevelGet';
import { getTermProfileEarlyYearsStart } from '../../../redux/configuration/actions';
import useTemplateConfiguration from './hooks/useTemplateConfiguration';
import DeleteConfigurationModal from './modal/DeleteConfigurationModal';
import SetInUseModal from './modal/SetInUseModal';
import ResultConfiguration from './modal/resultConfig';

const cols = [
  {
    title: 'Report Name',
    dataIndex: 'report_name',
    key: 'report_name',
  },
  {
    title: 'Result Template',
    dataIndex: 'result_template',
    key: 'result_template',
  },
  {
    title: 'Grading Format',
    dataIndex: 'grading_format',
    key: 'grading_format',
  },
  {
    title: 'Type',
    dataIndex: 'type',
    key: 'type',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
];

const ResultConfigTab = ({ currentTermUUID, canEdit }) => {
  const currentTermDTO = useSelector(selectCurrentTermDTO);
  const [configModal, setConfigModal] = useState(false);
  const [activeConfig, setActiveConfig] = useState(undefined);
  const [selectedTerm, setSelectedTerm] = useState({
    label: currentTermDTO?.school_term_definition?.name,
    value: currentTermUUID,
    extra: currentTermDTO,
  });
  const { id } = useParams();

  const [earlyYearsSettings, setEarlyYearsSettings] = useState([]);
  const dispatch = useDispatch();

  const { terms, loading: loadingTerms } = useAllTermsGet({});

  const {
    configurations,
    loading,
    gradingFormat,
    gradeFormatLoading,
    assessmentLoading,
    hasGradeFormat,
    hasAssessment,
    assessmentFormat,
    currentTerm,
    structuredAssessment,
    createConfiguration,
    postLoading,
    deleteLoading,
    deleteConfiguration,
    templates,
  } = useTemplateConfiguration({ level_id: id, termId: selectedTerm?.value });

  const { classLevel } = useClassLevelGet({ id });

  useEffect(() => {
    if (classLevel?.early_years || classLevel?.early_years === null) {
      dispatch(
        getTermProfileEarlyYearsStart({ id: selectedTerm?.value, callback: setEarlyYearsSettings }),
      );
    }
  }, [dispatch, classLevel, selectedTerm?.value]);

  const earlyYearsTraits = earlyYearsSettings.filter((d) => {
    return d.class_levels.find((i) => i.class_level_id === id);
  });

  const modalProps = {
    currentTermUUID: selectedTerm?.value ?? currentTermUUID,
    gradingFormat,
    gradeFormatLoading,
    assessmentLoading,
    hasGradeFormat,
    hasAssessment,
    assessmentFormat,
    currentTerm:
      {
        id: selectedTerm?.value,
        name: selectedTerm?.extra?.school_term_definition?.name,
        session: selectedTerm?.extra?.session?.id,
      } ?? {},
    structuredAssessment,
    createConfiguration,
    postLoading,
    activeConfig,
    templates,
    classLevel,
    earlyYearsTrait: earlyYearsTraits[0],
  };

  const [deleteModal, setDeleteModal] = useState(false);
  const [inUseModal, setInUseModal] = useState(false);
  const onClose = () => {
    setDeleteModal(false);
    setActiveConfig(undefined);
  };

  const onCloseSetInUse = () => {
    setInUseModal(false);
    setActiveConfig(undefined);
  };

  const handleDelete = (item) => {
    setActiveConfig(item);
    setDeleteModal(true);
  };

  const handleSetInUse = (item) => {
    setActiveConfig(item);
    setInUseModal(true);
  };

  const handleEdit = (item) => {
    setActiveConfig(item);
    setConfigModal(true);
  };

  const handleMenu = (item) => {
    return [
      {
        onClick: () => {
          handleEdit(item);
        },
        label: 'Edit Configuration',
        iconLeft: 'saf-edit-2',
        active: false,
      },
      {
        onClick: () => {
          handleSetInUse(item);
        },
        label: item.visible_to_parents ? 'Inactive' : 'Set in use',
        iconLeft: 'saf-check',
      },
      {
        onClick: () => handleDelete(item),
        label: 'Delete Configuration',
        iconLeft: 'saf-close-circle',
        active: item.visible_to_parents,
      },
    ].filter((item) => !item.visible_to_parents);
  };

  return (
    <Box>
      <BannerCard bgColor={Theme.PrimaryBorderColor} pad="0">
        <Box pad="20px">
          <Text uppercase size="10px" color={Theme.PrimaryFontColor}>
            Generic Report
          </Text>
        </Box>
        <Box pad="20px" background={transparentize(0.3, Theme.PrimaryFade)}>
          <Grid
            default="minmax(auto, 300px) minmax(auto, 300px) minmax(auto, 300px)"
            alignItems="center"
            gap="50px"
          >
            <Box pad="10px 0">
              <Text size="14px" bold block color={Theme.PrimaryFontColor}>
                Generic End of Term Report
              </Text>
              <Text
                uppercase
                color={transparentize(0.2, Theme.PrimaryFontColor)}
                size="8px"
                style={{ margin: '20px 0' }}
              >
                Report Name
              </Text>
            </Box>
            <Box pad="10px 0">
              <Text size="14px" bold block color={Theme.PrimaryFontColor}>
                Generic Report Template
              </Text>
              <Text
                uppercase
                color={transparentize(0.2, Theme.PrimaryFontColor)}
                size="8px"
                style={{ margin: '20px 0' }}
              >
                Result Template Name
              </Text>
            </Box>
            <Box pad="10px 0">
              <Text size="14px" bold block color={Theme.PrimaryFontColor}>
                <Badge color={Theme.PrimaryRed} label="Term still ongoing" />
              </Text>
              <Text
                uppercase
                color={transparentize(0.2, Theme.PrimaryFontColor)}
                size="8px"
                style={{ margin: '20px 0' }}
              >
                Status
              </Text>
            </Box>
            {/* <Box align="right">
                        </Box> */}
          </Grid>
        </Box>
      </BannerCard>

      <Spacer space={40} />

      <hr
        style={{
          borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
          borderBottom: 'none',
        }}
      />

      <Spacer space={40} />

      <Box>
        <Box margin="0 0 15px 0">
          <Grid default="1fr 1fr">
            <Box>
              <Select
                placeholder="Select term"
                value={selectedTerm}
                options={terms?.map((item) => {
                  return {
                    label: `${item?.school_term_definition?.term_definition?.description} (${item?.session?.id})`,
                    value: item?.term_id,
                    extra: item,
                  };
                })}
                onChange={(e) => setSelectedTerm(e)}
                width={300}
              />
            </Box>

            {canEdit ? (
              <Box align="right">
                <Button
                  onClick={() => {
                    if (classLevel?.early_years) {
                      if (earlyYearsTraits.length) {
                        setActiveConfig(undefined);
                        setConfigModal(!configModal);
                      } else {
                        Notify('No Early Years Trait configured for this level.', {
                          status: 'error',
                          position: 'top-right',
                        });
                      }
                      return;
                    }
                    if (!hasGradeFormat) {
                      Notify('No Grading format configured for this level.', {
                        status: 'error',
                        position: 'top-right',
                      });
                    }
                    if (!hasAssessment) {
                      Notify('No Assessment format configured for this level.', {
                        status: 'error',
                        position: 'top-right',
                      });
                    } else {
                      setActiveConfig(undefined);
                      setConfigModal(!configModal);
                    }
                  }}
                >
                  Add configuration
                </Button>
              </Box>
            ) : null}
          </Grid>
        </Box>
        {loading ? (
          <Box pad="150px 0">
            <Loader color={Theme.PrimaryColor} section />
          </Box>
        ) : configurations.length > 0 ? (
          <Table striped cellPad="12px 15px">
            <table>
              <thead>
                <tr>
                  {cols &&
                    cols.map((elem, index) => {
                      return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                    })}
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {configurations &&
                  configurations.map((config) => {
                    const status = true;

                    return (
                      <tr key={config.id}>
                        <td data-label={'config_name'}>{config.config_name}</td>
                        <td data-label={'report_template'}>{config?.report_template_name}</td>
                        <td data-label={'grade_format'}>{config?.grade_group?.group_name}</td>
                        <td key="status" data-label="status">
                          {config?.type}
                        </td>
                        <td key="status" data-label="status">
                          {config.visible_to_parents ? (
                            <Badge color={Theme.PrimaryGreen} label={'in use'} />
                          ) : (
                            <Badge color={Theme.PrimaryRed} label={'not in use'} />
                          )}
                        </td>
                        <td key="action" data-label="action">
                          {canEdit ? (
                            <DropDown
                              label={
                                <Button
                                  color={Theme.PrimaryFade}
                                  fontColor={Theme.PrimaryGrey}
                                  pad="0 10px"
                                  icon={<i className="saf-more" />}
                                />
                              }
                              trigger="click"
                              menuAlign="bottom right"
                              menuList={handleMenu(config)}
                            />
                          ) : null}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </Table>
        ) : (
          <>
            <Box>
              <EmptyState type="documents" title="No configuration set." />
            </Box>
          </>
        )}
      </Box>

      <ResultConfiguration
        open={configModal}
        close={() => {
          setConfigModal(!configModal);
          setActiveConfig(undefined);
        }}
        {...modalProps}
      />

      <DeleteConfigurationModal
        title={activeConfig?.config_name}
        open={deleteModal}
        onClose={onClose}
        deleteConfiguration={() => deleteConfiguration(activeConfig?.id, onClose)}
        loading={deleteLoading}
      />
      <SetInUseModal
        title={activeConfig?.config_name}
        open={inUseModal}
        activeConfig={activeConfig}
        onClose={onCloseSetInUse}
        createConfiguration={createConfiguration}
        loading={postLoading}
        classLevel={classLevel}
      />
    </Box>
  );
};

export default ResultConfigTab;
