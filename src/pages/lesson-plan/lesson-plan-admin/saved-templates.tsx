import {
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Text,
} from '@flexisaf/flexibull2';
import EmptyFolder from 'assets/emptyFolder.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useClassLevelsFetch from 'general-hooks/useClassLevelsFetch';
import { LessonPlanTemplateDto } from 'generated';
import moment from 'moment';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import useDeleteConfigTemplate from './hooks/useDeleteConfigTemplate';
import useFetchConfigTemplates from './hooks/useFetchConfigTemplates';
import DeleteConfigModal from './modals/deleteConfig';

const StatsBox = styled.div`
  background-color: #fff;
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 30px;
  position: relative;

  & i {
    position: absolute;
    color: ${(props) => (props.iconColor ? props.iconColor : Theme.PrimaryGrey)};
    display: block;
    top: -30px;
    left: -60px;
    font-size: 100px;
  }
`;

const SavedTemplates = () => {
  const history = useNavigate();

  const {
    loading,
    fetchConfigTemplates,
    ConfigTemplates,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    setPageable,
    setSearch,
  } = useFetchConfigTemplates();

  const [configData, setConfigData] = useState<LessonPlanTemplateDto>({});
  const [deleteModal, setDeleteModal] = useState<boolean>(false);

  const handleDeleteCallback = () => {
    setDeleteModal(false);
    fetchConfigTemplates();
  };

  const { classLevels } = useClassLevelsFetch();

  const { deleting, deleteConfigTemplate } = useDeleteConfigTemplate({
    callback: handleDeleteCallback,
  });

  return (
    <>
      <Box margin="50px 0 18px 0">
        <Grid
          default="minmax(auto, 250px)  minmax(auto, 200px) auto max-content"
          md="minmax(auto, 300px)  minmax(auto, 300px) auto max-content"
          sm="1fr"
          alignItems="center"
        >
          <Box>
            <Input
              block
              placeholder="Search by template name"
              onChange={(e) => setSearch(e.target.value)}
            />
          </Box>
          <Box>
            <Select
              block
              label="Class"
              placeholder="All classes"
              options={classLevels.map((level) => ({
                label: level.short_name,
                value: level.id,
              }))}
              // onChange={(e) => setSearchTerm(e.value)}
            />
          </Box>
          <Box />
          <Box>
            <Button
              style={{ marginRight: '10px' }}
              iconLeft={<i className="saf-setting-2" style={{ fontSize: '15px' }}></i>}
              onClick={() => history('/configure-template?activeTab=1')}
              color={Theme.PrimaryFontColor}
            >
              {' '}
              Configure new template
            </Button>
          </Box>
        </Grid>
      </Box>
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          {ConfigTemplates?.length ? (
            <>
              <Box pad="15px 0">
                <Grid default="1fr" sm="1fr">
                  {ConfigTemplates.map((item) => (
                    <StatsBox key={item.id} style={{ padding: '0' }}>
                      <Box style={{ zIndex: 3, position: 'relative' }}>
                        <Grid
                          default="auto max-content"
                          alignItems="center"
                          style={{
                            borderBottom: `1px solid ${Theme.PrimaryBorderColor}`,
                            padding: '10px',
                          }}
                        >
                          <Grid
                            default="auto max-content"
                            alignitems="center"
                            style={{ padding: '20px' }}
                            gap="30px"
                          >
                            <Box>
                              <Text uppercase size={Theme.Small}>
                                {' '}
                                Assigned Class Level{' '}
                              </Text>
                              <Text
                                block
                                size={Theme.H6}
                                style={{ fontWeight: '600', lineHeight: '2' }}
                              >
                                {item?.class_level_dtos?.map((item) => `${item?.name}, `)}
                              </Text>
                            </Box>
                            <Box>
                              <Text uppercase size={Theme.Small}>
                                {' '}
                                Template Name{' '}
                              </Text>
                              <Text
                                block
                                size={Theme.H6}
                                style={{ fontWeight: '600', lineHeight: '2' }}
                              >
                                {item.name?.replaceAll('_', ' ')}
                              </Text>
                            </Box>
                          </Grid>

                          <Box>
                            <Box margin="10px 6px">
                              <Button
                                pale
                                spaceRight
                                height={33}
                                color={Theme.PrimaryRed}
                                fontColor={Theme.PrimaryRed}
                                onClick={() => {
                                  setConfigData(item);
                                  setDeleteModal(true);
                                }}
                              >
                                {' '}
                                Delete{' '}
                              </Button>
                              <Button
                                onClick={() =>
                                  history(`/configure-template?id=${item.id}&activeTab=1`, {
                                    state: item,
                                  })
                                }
                                pale
                                height={33}
                                color={Theme.PrimaryColor}
                              >
                                {' '}
                                Edit Template{' '}
                              </Button>
                            </Box>
                          </Box>
                        </Grid>
                        <Box
                          block
                          style={{
                            background: '#F8F8F8',
                            borderRadius: `0 0 ${Theme.SecondaryRadius} ${Theme.SecondaryRadius}`,
                          }}
                        >
                          <Grid
                            default="minmax(auto, 300px) auto max-content"
                            md="1fr"
                            sm="1fr"
                            alignItems="center"
                            style={{
                              padding: '10px 20px',
                            }}
                          >
                            <Box>
                              <Text style={{ lineHeight: '30px' }}>
                                <span className="saf-clock" />
                                Created on: {moment(item?.date_created).format('DD/MM/YYYY')}
                              </Text>
                            </Box>
                            <Box />
                          </Grid>
                        </Box>
                      </Box>
                    </StatsBox>
                  ))}
                </Grid>
                <FlexiPagination
                  pageCounts={pageOptions}
                  itemsDisplayed
                  total={totalElements}
                  pageSize={limit}
                  onChange={(page) => setOffset(page - 1)}
                  changePageSize={({ value }) => setLimit(value)}
                  current={page}
                />
              </Box>
              <DeleteConfigModal
                open={deleteModal}
                close={() => setDeleteModal(false)}
                configData={configData}
                isLoading={deleting}
                deleteConfigTemplate={() => deleteConfigTemplate(configData?.id || '')}
              />
            </>
          ) : (
            <CustomEmptyState
              image={EmptyFolder}
              title="No record found"
              info="There are currently no saved templated, click the button below to configure a template"
              action={
                <Box align="center">
                  <Button
                    style={{ marginRight: '10px' }}
                    iconLeft={<i className="saf-setting-2" style={{ fontSize: '15px' }}></i>}
                    onClick={() => history('/configure-template?activeTab=1')}
                  >
                    {' '}
                    Configure new lesson plan template
                  </Button>
                </Box>
              }
            />
          )}
        </>
      )}
    </>
  );
};

export default SavedTemplates;
