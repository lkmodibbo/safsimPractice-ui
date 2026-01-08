import { Box, Tabs } from '@flexisaf/flexibull2';
import { connect } from 'react-redux';

import { Theme } from 'config/theme';

import { NotificationConfiguration } from './NotificationConfiguration';
import OutBox from './OutBox';

const NotificationConfig = () => {
  return (
    <Box>
      {/* <PageTitleComponent title="Notification Configuration" /> */}
      <Box margin="20px 0" pad="5px 0">
        <Tabs
          mode="segmented"
          highlightColor={Theme.PrimaryColor}
          color={Theme.PrimaryColor}
          labelColor={Theme.PrimaryColor}
          padContent="10px 0"
        >
          <div
            // @ts-ignore
            label="Scheduled"
            iconRight={<i className="saf-timer-start" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <NotificationConfiguration />
          </div>
          <div
            // @ts-ignore
            label="Outbox"
            iconRight={<i className="saf-send-1" style={{ fontSize: '16px' }} />}
            persist={false}
          >
            <OutBox />
          </div>
        </Tabs>
      </Box>
    </Box>
  );
};

export default connect(null, null)(NotificationConfig);
// i just replaced the mapStateToProps and mapDispatchToProps with null so i could display this inside the other config tabs
