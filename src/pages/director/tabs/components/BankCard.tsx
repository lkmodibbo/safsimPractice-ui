import {
  Box,
  Button,
  Grid,
  Loader,
  ProgressBar,
  Spacer,
  StatusIndicator,
  Table,
  Tag,
  Text,
} from '@flexisaf/flexibull2';
import EmptyStateImg from 'assets/classEmptyState.svg';
import { CustomEmptyState } from 'components/EmptyState';
import { Theme } from 'config/theme';
import useBankSettingsTrack from 'pages/director/hooks/useBankSettingsTrack';
import ConfigStatusModal from 'pages/director/modals/ConfigStatusModal';
import { darken } from 'polished';
import Media from 'react-media';
import styled from 'styled-components';
import useBreakpointValue from 'utils/useBreakpointValue/useBreakpointValue';
import useDisclosure from 'utils/useDisclosure/useDisclosure';

const ProfileCard = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  background-color: #fff;
  position: relative;
  border: 1px solid ${Theme.PrimaryBorderColor};
  margin-bottom: 5px;
`;

const BankCard = () => {
  const {
    loading,
    bankAccounts,
    activeLevels: classLevels,
    levelsConfigured,
    isComplete,
    percentageConfigured,
    levelConfigurations,
  } = useBankSettingsTrack();
  const color = isComplete ? Theme.PrimaryGreen : Theme.PrimaryFontColor;
  const { isOpen, onOpen, onClose } = useDisclosure();

  const padding = useBreakpointValue({ base: '0px 15px', md: '0 36px' });
  const progressPadding = useBreakpointValue({ base: '10px 15px 15px', md: '36px' });
  const tablePadding = useBreakpointValue({ base: '20px 15px', md: '20px 36px' });

  return (
    <>
      <Box
        margin="0 0 30px"
        background="#fff"
        style={{
          border: `1px solid ${Theme.PrimaryBorderColor}`,
          borderRadius: Theme.SecondaryRadius,
        }}
      >
        <Box
          height="90px"
          display="flex"
          pad={padding}
          style={{ alignItems: 'center', borderBottom: `1px solid ${Theme.PrimaryBorderColor}` }}
        >
          <Box width="50%">
            <Text block bold size={Theme.H6}>
              Bank Accounts Configured
            </Text>
            {padding === '0px 15px' ? null : (
              <>
                <Spacer space={10} />
                <Text color={Theme.PrimaryGrey}>
                  Total bank accounts configured for different class levels.
                </Text>
              </>
            )}
          </Box>
          {/* <Box align="right" width="50%">
            <Button pale> Notify admin </Button>
          </Box> */}
        </Box>
        {loading ? (
          <Box pad="36px 0">
            <Loader section color={Theme.PrimaryColor} />
          </Box>
        ) : (
          <Box pad={progressPadding} width="100%">
            <Grid default="1fr 1fr" alignItems="center">
              <Box>
                <Text bold size="14px">
                  {levelsConfigured?.length}
                </Text>
                <Text style={{ fontWeight: '400' }}>
                  / {classLevels.length} class level(s) configured
                </Text>
              </Box>
              <Box align="right">
                <Button
                  color={color}
                  fontColor="#FFF"
                  iconRight={<i className="saf-arrow-right-1" />}
                  height={32}
                  onClick={onOpen}
                >
                  {' '}
                  view list
                </Button>
              </Box>
            </Grid>
            <Box pad="15px 0" width="60%">
              <ProgressBar height="6px" value={percentageConfigured} color={color} />
            </Box>
            <Box>
              <StatusIndicator label="Configured" color={color} />
              <StatusIndicator label="Not Configured" color={Theme.PrimaryBackground} />
            </Box>
          </Box>
        )}
        <Box pad={tablePadding} style={{ borderTop: `1px solid ${Theme.PrimaryBorderColor}` }}>
          {loading ? (
            <Box pad="100px 0">
              <Loader section color={Theme.PrimaryColor} />
            </Box>
          ) : bankAccounts.length ? (
            <Media query="(max-width: 480px)">
              {(matches) => {
                return matches ? (
                  <Grid sm="1fr">
                    {bankAccounts.map((account) => (
                      <ProfileCard key={account.id}>
                        <Box
                          pad="15px"
                          display="flex"
                          style={{ justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <Box>
                            <Text block color={Theme.PrimaryFontColor}>
                              {account.class_level?.short_name}
                            </Text>
                          </Box>
                          <Box>
                            {account.default_account && (
                              <Tag
                                color={Theme.PrimaryOrange}
                                style={{
                                  border: 'none',
                                  borderRadius: Theme.SecondaryRadius,
                                  cursor: 'pointer',
                                }}
                              >
                                <Text color={darken(0.2, Theme.PrimaryOrange)}>Default</Text>
                              </Tag>
                            )}
                          </Box>
                        </Box>
                        <Box
                          pad="10px 15px"
                          style={{
                            borderTop: `1px solid ${Theme.PrimaryBorderColor}`,
                          }}
                        >
                          <Grid sm="1fr 1fr" gap="15px" alignItems="center">
                            <Box>
                              <Text block>Bank Name</Text>
                              <Text style={{ fontWeight: '700' }}>{account.bank?.name}</Text>
                            </Box>
                            <Box>
                              <Text block>Acct. Number</Text>
                              <Text style={{ fontWeight: '700' }}>{account.account_number}</Text>
                            </Box>
                            <Box>
                              <Text block>Acct. Name</Text>
                              <Text style={{ fontWeight: '700' }}>{account.account_name}</Text>
                            </Box>
                            <Box>
                              <Text block>Phone Number</Text>
                              <Text style={{ fontWeight: '700' }}>{account.phone_number}</Text>
                            </Box>
                            <Box>
                              <Text block>Phone Number</Text>
                              <Text style={{ fontWeight: '700' }}>{account.email}</Text>
                            </Box>
                          </Grid>
                        </Box>
                      </ProfileCard>
                    ))}
                  </Grid>
                ) : (
                  <Table naked hasShadow striped cellPad="12px 15px">
                    <table>
                      <thead>
                        <tr>
                          <th>Class Level</th>
                          <th>Bank Name</th>
                          <th>Account Number</th>
                          <th>Account Name</th>
                          <th>Phone Number</th>
                          <th>Email</th>
                          <th>Default Acct.</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bankAccounts.map((account) => (
                          <tr key={account.id}>
                            <td>{account.class_level?.short_name}</td>
                            <td>{account.bank?.name}</td>
                            <td>{account.account_number}</td>
                            <td>{account.account_name}</td>
                            <td>{account.phone_number}</td>
                            <td>{account.email}</td>
                            <td>
                              {account.default_account && (
                                <Tag
                                  color={Theme.PrimaryOrange}
                                  style={{
                                    border: 'none',
                                    borderRadius: Theme.SecondaryRadius,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Text color={darken(0.2, Theme.PrimaryOrange)}>Default</Text>
                                </Tag>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Table>
                );
              }}
            </Media>
          ) : (
            <CustomEmptyState
              image={EmptyStateImg}
              title="No bank account found"
              info="No bank account has been set up for any class level."
            />
          )}
        </Box>
      </Box>
      <ConfigStatusModal
        title="Bank Account Configuration Status"
        disableClick
        levelConfigurations={levelConfigurations}
        open={isOpen}
        close={() => onClose()}
      />
    </>
  );
};

export default BankCard;
