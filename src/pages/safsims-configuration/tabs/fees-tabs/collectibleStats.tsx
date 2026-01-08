/* eslint-disable */
import {
  Avatar,
  Box,
  Button,
  CardSection,
  DashCard,
  FlexiPagination,
  Grid,
  Loader,
  PageTitle,
  Select,
  Spacer,
  StatusIndicator,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import EmptyState from 'assets/academics.svg';
import { CustomEmptyState } from 'components/EmptyState';
import BreadCrumbs from 'components/breadcrumb';
import { Theme } from 'config/theme';
import useGroupTermsBySessions from 'general-hooks/term-hooks/useGroupTermsBySessions';
import moment from 'moment';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { nameOrder } from 'utils/utils';
import IssueOut from './../../../fees-management/student-profile-page/modals/issueOut';
import UndoIssueOut from './../../../fees-management/student-profile-page/modals/undoIssueOut';
import useFetchCollectibleById from './../hooks/useFetchCollectibleById';

const CollectibleStats = () => {
  const { id } = useParams();

  const [issueOutModal, setIssueOutModal] = useState(false);
  const [unIssueOutModal, setUnIssueOutModal] = useState(false);
  const [currentData, setCurrentData] = useState({});

  const {
    selectTermOptions,
    selectedTerm,
    sessionValue,
    setSelectTermOptions,
    setSelectedTerm,
    setSessionValue,
    groupedTermsBySessions,
  } = useGroupTermsBySessions({});

  const {
    stats,
    loading,
    collectibleDto,
    buttonLoading,
    updateCollectible,
    setOffset,
    setLimit,
    limit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  } = useFetchCollectibleById({
    payableItemId: id,
    termId: selectedTerm?.value?.term_id,
  });

  const getPaymentStatus = (status) => {
    switch (status) {
      case 'FULL':
        return 'Paid';
      case 'OVER_PAID':
        return 'Paid';
      case 'PART':
        return 'Part Pard';
      case 'UNPAID':
        return 'Not paid';

      default:
        break;
    }
  };

  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Collectible Statistics </Text>
      </PageTitle>
      <BreadCrumbs
        links={[{ path: `/fees-configuration?activeTab=2`, text: 'Back' }]}
        last={`Item details`}
      />
      <Spacer space={20} />
      <Grid default=" max-content max-content">
        <Select
          value={sessionValue}
          options={Object.keys(groupedTermsBySessions).map((item) => ({
            label: item,
            value: groupedTermsBySessions[item],
          }))}
          onChange={(e) => {
            setSessionValue(e);
            setSelectedTerm(null);
            setSelectTermOptions(e.value);
          }}
          label={<Text size={Theme.Paragraph}> Session </Text>}
        />
        <Select
          value={selectedTerm}
          options={selectTermOptions?.map((item) => ({
            label: item?.school_term_definition?.name,
            value: item,
          }))}
          onChange={(e) => {
            setSelectedTerm(e);
          }}
          label={<Text size={Theme.Paragraph}> Term </Text>}
        />
      </Grid>
      <Spacer space={20} />
      {loading ? (
        <Box pad="150px 0">
          <Loader color={Theme.PrimaryColor} section />
        </Box>
      ) : (
        <>
          <Grid default="1fr 1fr 1fr 1fr">
            <DashCard color={Theme.PrimaryWhite} elevate>
              <CardSection topLeft>
                <Text size={Theme.H5}>
                  {' '}
                  <span className="saf-flash-circle-1" />{' '}
                </Text>
              </CardSection>
              <CardSection bottomLeft>
                <Text block size={Theme.H4}>
                  {' '}
                  {stats?.total || 0}
                </Text>
                <Text>Total collectibles issued</Text>
              </CardSection>
              <CardSection topRight>
                <Box align="right">
                  <Text block color={Theme.PrimaryGreen}>
                    Collected
                  </Text>
                  <Text size="16px">{stats?.collected || 0}</Text>
                </Box>
              </CardSection>
              <CardSection bottomRight>
                <Box align="right">
                  <Text block color={Theme.PrimaryOrange}>
                    Pending
                  </Text>
                  <Text size="16px">{stats?.pending || 0}</Text>
                </Box>
              </CardSection>
            </DashCard>
          </Grid>
          <Spacer space={20} />
          {collectibleDto.length ? (
            <>
              <Table striped cellPad="12px 15px">
                <table>
                  <thead>
                    <tr>
                      <th>S/N</th>
                      <th>Studnet Name</th>
                      <th>Status</th>
                      <th>Payment Status</th>
                      <th>Date Issued</th>
                      <th style={{ textAlign: 'right' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {collectibleDto.map((item, index) => (
                      <tr key={item?.id}>
                        <td>{++index}</td>
                        <td>
                          <Box display="flex" style={{ alignItems: 'center' }}>
                            <Avatar round size="30px" name={nameOrder({ data: item.student })} />
                            <Box margin="0 0 0 10px">
                              <Text block>{nameOrder({ data: item.student })}</Text>
                              <Text color={Theme.PrimaryGrey}>{item.student?.student_id}</Text>
                            </Box>
                          </Box>
                        </td>
                        <td>
                          {item?.status === 'COLLECTED' ? (
                            <StatusIndicator label="Collected" color={Theme.PrimaryGreen} />
                          ) : (
                            <StatusIndicator
                              label="Pending collection"
                              color={Theme.PrimaryOrange}
                            />
                          )}
                        </td>
                        <td>
                          <Text size={Theme.Paragraph}>{getPaymentStatus(item?.payment_type)}</Text>
                        </td>
                        <td>
                          <Text size={Theme.Paragraph}>
                            {item.status === 'COLLECTED'
                              ? moment(item.date_issued).format('DD MMMM, YYYY')
                              : '-- / --'}
                          </Text>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {item.status === 'COLLECTED' ? (
                            <Button
                              pale
                              color={Theme.PrimaryFontColor}
                              fontColor={Theme.PrimaryFontColor}
                              onClick={() => {
                                setUnIssueOutModal(true);
                                setCurrentData(item);
                              }}
                              iconLeft={
                                <i className="saf-back-square" style={{ fontSize: '14px' }} />
                              }
                            >
                              {' '}
                              <Text size={Theme.Paragraph}>Undo issue out</Text>{' '}
                            </Button>
                          ) : (
                            <Button
                              pale
                              color={Theme.PrimaryColor}
                              fontColor={Theme.PrimaryColor}
                              iconLeft={<i className="saf-flash-1" style={{ fontSize: '14px' }} />}
                              onClick={() => {
                                setIssueOutModal(true);
                                setCurrentData(item);
                              }}
                            >
                              {' '}
                              <Text size={Theme.Paragraph}>Issue Out</Text>{' '}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Table>
              <FlexiPagination
                pageCounts={pageOptions}
                itemsDisplayed
                total={totalElements}
                pageSize={limit}
                onChange={(page) => {
                  setOffset(page - 1);
                }}
                changePageSize={({ value }) => setLimit(value)}
                current={page}
              />
            </>
          ) : (
            <CustomEmptyState image={EmptyState} title="There are currently no records." />
          )}
        </>
      )}

      <IssueOut
        open={issueOutModal}
        close={() => setIssueOutModal(false)}
        buttonLoading={buttonLoading}
        submit={() =>
          updateCollectible(
            { ...currentData, status: 'COLLECTED' },
            () => setIssueOutModal(false),
            false,
          )
        }
      />
      <UndoIssueOut
        open={unIssueOutModal}
        close={() => setUnIssueOutModal(false)}
        buttonLoading={buttonLoading}
        submit={() =>
          updateCollectible(
            { ...currentData, status: 'PENDING_COLLECTION' },
            () => setUnIssueOutModal(false),
            false,
          )
        }
      />
    </Box>
  );
};

export default CollectibleStats;
