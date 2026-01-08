import { Box, Button, Tag, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import { TermContextActions, useTermContext } from '../hooks/termContext';

interface IProps {
  statusSettings: any;
  title: string;
  state: TermContextActions;
  loading?: boolean;
}

const SetupStatusItem = ({ statusSettings, title, state, loading }: IProps) => {
  const { setActiveState, selectedModules } = useTermContext();
  const show = selectedModules?.includes(state);

  return (
    <>
      {show && (
        <>
          <Box
            margin="0 0 10px"
            style={{
              borderRadius: '5px',
              border: `1px solid ${Theme.PrimaryBorderColor}`,
            }}
          >
            <Box pad="22px" display="flex" style={{ alignItems: 'center' }}>
              <Box width="50%">
                <Text bold size="12px" color={Theme.PrimaryGrey}>
                  {title}
                </Text>
              </Box>
              <Box width="50%" align="right">
                {loading ? (
                  <Text size="12px" color={Theme.PrimaryGrey}>
                    In progress
                  </Text>
                ) : statusSettings?.success ? (
                  <Tag
                    color={
                      statusSettings?.success === 'skipped' ? Theme.PrimaryGrey : Theme.PrimaryGreen
                    }
                    style={{ border: 'none', borderRadius: '5px' }}
                  >
                    <>
                      <i className="saf-fi-rr-check" />
                      <Text style={{ margin: '0 0 0 5px' }}>
                        {statusSettings?.success === 'skipped' ? 'Skipped' : 'Passed'}
                      </Text>
                    </>
                  </Tag>
                ) : (
                  statusSettings?.error && (
                    <Tag color={Theme.PrimaryRed} style={{ border: 'none', borderRadius: '5px' }}>
                      <>
                        <i className="saf-flag" />
                        <Text style={{ margin: '0 0 0 5px' }}>Failed</Text>
                      </>
                    </Tag>
                  )
                )}
              </Box>
            </Box>
            {statusSettings?.error && (
              <Box
                pad="14px 22px"
                display="flex"
                background={lighten(0.08, Theme.PrimaryBorderColor)}
                style={{ borderRadius: '0 0 5px 5px', alignItems: 'center' }}
              >
                <Box width="70%">
                  <Text color={Theme.PrimaryRed}>
                    {statusSettings.error ||
                      'Sorry something went wrong, check your internet and try again'}
                  </Text>
                </Box>
                <Box width="30%" align="right">
                  <Button
                    onClick={() => {
                      setActiveState(state);
                    }}
                    color="rgba(0, 0, 0, 0)"
                    fontColor={Theme.PrimaryGrey}
                    iconLeft={<i className="saf-fi-rr-rotate-right" />}
                  >
                    Retry
                  </Button>
                </Box>
              </Box>
            )}
          </Box>
        </>
      )}
    </>
  );
};

export default SetupStatusItem;
