import {
  Box,
  Button,
  CardSection,
  DashCard,
  FlexiPagination,
  Grid,
  Input,
  Loader,
  Select,
  Spacer,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import Chat from 'assets/Chat.svg';
import EmptyStateImg from 'assets/classEmptyState.svg';
import DeleteModal from 'components/DeleteModal/DeleteModal';
import { CustomEmptyState } from 'components/EmptyState';
import InforBubble from 'components/alert/InforBubble';
import { Theme } from 'config/theme';
import { ParentSignupDto } from 'generated';
import moment from 'moment';
import { darken } from 'polished';
import { useState } from 'react';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';
import useParentRequestApproval from './hooks/useParentRequestApproval';
import useParentRequestStats from './hooks/useParentRequestStats';
import useParentSignupRequests from './hooks/useParentSignupRequests';
import SignupDetail from './modal/detail';

const columns = [
  {
    title: 'Name',
    dataIndex: 'name',
    key: 'name',
  },
  {
    title: 'Email Address',
    dataIndex: 'email_address',
    key: 'email',
  },
  {
    title: 'Active WhatsApp Number',
    dataIndex: 'active_WhatsApp_no',
    key: 'active_WhatsApp_no',
  },
  {
    title: 'No. Of Children',
    dataIndex: 'no_of_children',
    key: 'no_of_children',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Date Submitted',
    dataIndex: 'date',
    key: 'date',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const SignupApproval = () => {
  const [openDetails, setOpenDetails] = useState(false);
  const { handleApproval, loading: approving } = useParentRequestApproval();
  const {
    loading,
    signUpRequests,
    setOffset,
    setLimit,
    limit,
    totalElements,
    page,
    pageOptions,
    searchText,
    setSearchText,
    updateSignUpRequests,
    setStatus,
    status,
  } = useParentSignupRequests();

  const { isOpen, onClose, onOpen } = useDisclosure();
  const { loadingStats, statistics } = useParentRequestStats();
  const [activeRequest, setActiveRequest] = useState<ParentSignupDto | undefined>(undefined);

  const viewDetails = (data) => {
    setActiveRequest(data);
    setOpenDetails(!openDetails);
  };

  const width = useBreakpointValue({ base: '100%', md: '40%' });
  const pageTitleTextSize = useBreakpointValue({ base: Theme.H6, md: Theme.H5 });
  const emptyStateWidth = useBreakpointValue({ base: 'auto', md: '400px' });

  const host = window.location.host;

  return (
    <Box margin="20px 0">
      <InforBubble
        // icon="saf-information"
        img={Chat}
        header="Explainer"
        info={
          <Text>
            Sign up approval is a list of all sign up request made my parents linking themselves to
            their children. Use this link "<b>{host}/sign-up-parent</b>" for parents to send in
            their sign up request to be approved or declined.
          </Text>
        }
      />
      <Box>
        <Box margin="30px 0 35px">
          <Grid default="1fr 1fr 1fr 1fr" sm="1fr 1fr">
            <DashCard
              icon={<span className="saf-box-tick" />}
              iconColor={Theme.PrimaryFontColor}
              color={Theme.PrimaryWhite}
            >
              <CardSection topLeft></CardSection>
              <CardSection bottomLeft>
                <Text block size="24px">
                  {statistics?.submitted || 0}
                </Text>
                <Spacer />
                <Text size="12px">Total no. submitted</Text>
              </CardSection>
            </DashCard>
            <DashCard
              icon={<span className="saf-like-shapes" />}
              iconColor={Theme.PrimaryGreen}
              color={Theme.PrimaryWhite}
            >
              <CardSection topLeft></CardSection>
              <CardSection bottomLeft>
                <Text block size="24px" color={Theme.PrimaryGreen}>
                  {statistics?.approved || 0}
                </Text>
                <Spacer />
                <Text size="12px">Approved</Text>
              </CardSection>
            </DashCard>
            <DashCard
              icon={<span className="saf-slash" />}
              iconColor={Theme.PrimaryRed}
              color={Theme.PrimaryWhite}
            >
              <CardSection topLeft></CardSection>
              <CardSection bottomLeft>
                <Text block size="24px" color={Theme.PrimaryRed}>
                  {statistics?.declined || 0}
                </Text>
                <Spacer />
                <Text size="12px">Declined</Text>
              </CardSection>
            </DashCard>
            <DashCard
              icon={<span className=" saf-information" />}
              iconColor={Theme.PrimaryBlue}
              color={Theme.PrimaryWhite}
            >
              <CardSection topLeft></CardSection>
              <CardSection bottomLeft>
                <Text block size="24px" color={Theme.PrimaryBlue}>
                  {(statistics?.submitted || 0) -
                    ((statistics?.declined || 0) + (statistics?.approved || 0))}
                </Text>
                <Spacer />
                <Text size="12px">Pending</Text>
              </CardSection>
            </DashCard>
          </Grid>
        </Box>

        <Box>
          <Grid
            default="minmax(auto, 300px) minmax(auto, 150px) minmax(auto, 150px) auto max-content"
            sm="1fr"
          >
            <Input
              placeholder="Search by name / email"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />

            <Select
              placeholder="Select Status"
              value={status}
              isClearable
              onChange={setStatus}
              options={[
                {
                  label: 'APPROVED',
                  value: 'APPROVED',
                },
                {
                  label: 'DECLINED',
                  value: 'DECLINED',
                },
                {
                  label: 'PENDING',
                  value: 'PENDING',
                },
              ]}
            />
          </Grid>
        </Box>
        {loading || loadingStats ? (
          <Box pad="150px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : !signUpRequests.length ? (
          <CustomEmptyState
            image={EmptyStateImg}
            title="No request found"
            info="Your are yet to recieve any parent sign up request"
            width={emptyStateWidth}
          />
        ) : (
          <>
            <Table naked hasShadow striped cellPad="15px 20px">
              <table>
                <thead>
                  <tr>
                    {columns &&
                      columns.map((elem, index) => {
                        return <th key={elem.key ? elem.key : index}>{elem.title}</th>;
                      })}
                  </tr>
                </thead>
                <tbody>
                  {signUpRequests.map((item) => (
                    <tr>
                      <td>
                        {item.first_name} {item.last_name}
                      </td>
                      <td>{item.email}</td>
                      <td>{item.phone}</td>
                      <td>{item.children_count}</td>
                      <td>{item.gender}</td>
                      <td>{moment(item.date_created).format('DD/MM/YYYY')}</td>
                      <td>
                        <Tag
                          color={
                            item.status === 'PENDING'
                              ? '#BFD8FC'
                              : item.status === 'APPROVED'
                              ? Theme.PrimaryGreen
                              : Theme.PrimaryRed
                          }
                          style={{
                            border: 'none',
                            borderRadius: Theme.SecondaryRadius,
                            cursor: 'pointer',
                          }}
                        >
                          {item.status === 'APPROVED' ? (
                            <Text color={darken(0.2, Theme.PrimaryGreen)}>Approved</Text>
                          ) : item.status === 'PENDING' ? (
                            <Text color={darken(0.2, '#0066F5')}>Pending</Text>
                          ) : (
                            <Text color={darken(0.2, Theme.PrimaryRed)}>Declined</Text>
                          )}
                        </Tag>
                      </td>
                      <td>
                        <Button
                          onClick={() => {
                            viewDetails(item);
                          }}
                          pale
                        >
                          Review
                        </Button>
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
              onChange={(page) => setOffset(page - 1)}
              changePageSize={({ value }) => setLimit(value)}
              current={page}
            />
          </>
        )}
      </Box>

      <SignupDetail
        onDelete={() => {
          onOpen();
        }}
        open={openDetails}
        close={() => {
          setActiveRequest(undefined);
          setOpenDetails(false);
        }}
        activeRequest={activeRequest}
        updateSignUpRequests={updateSignUpRequests}
      />

      <DeleteModal
        isOpen={isOpen}
        onClose={() => {
          onClose();
        }}
        title="Decline Sign Up Request"
        description="This action will reject this request. Please confirm."
        deleteText="Decline"
        isLoading={approving}
        onDelete={() =>
          handleApproval({
            id: activeRequest?.parent_id || '',
            status: {
              status: 'DECLINED',
            },
            callback: () => {
              updateSignUpRequests({
                ...activeRequest,
                status: 'DECLINED',
              });
              setActiveRequest(undefined);
              onClose();
              setOpenDetails(false);
            },
          })
        }
      />
    </Box>
  );
};

export default SignupApproval;
