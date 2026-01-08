import { Badge, Box, Text } from '@flexisaf/flexibull2';
import { Fragment } from 'react';

import { Theme } from 'config/theme';

export const renderNotificationStatus = (status: string): JSX.Element => {
  switch (status) {
    case 'READ':
      return <Badge color={Theme.PrimaryGreen} label="Read" />;
    case 'FAILED':
      return <Badge color={Theme.PrimaryRed} label="Failed" />;
    case 'PENDING':
      return <Badge color={Theme.PrimaryOrange} label="Pending" />;
    case 'DELIVERED':
      return <Badge color={Theme.PrimaryBlue} label="Delivered" />;
    case 'SENT':
      return <Badge color={Theme.PrimaryBlue} label="Sent" />;
    default:
      return <Fragment></Fragment>;
  }
};

export const renderChannelList = (channels: string): JSX.Element => {
  switch (channels) {
    case 'EMAIL':
      return (
        <Box style={{ display: 'flex', alignItems: 'center' }}>
          <i
            className="saf-sms-star"
            title="Email Channel"
            style={{ fontSize: '20px', margin: '2px', color: Theme.PrimaryBlue }}
          />
          <Text>Email</Text>
        </Box>
      );
    case 'WHATSAPP':
      return (
        <Box style={{ display: 'flex', alignItems: 'center' }}>
          <i
            className="saf-whatsapp"
            title="WhatsAPP Channel"
            style={{ fontSize: '20px', margin: '2px', color: Theme.PrimaryGreen }}
          />
          <Text>WhatsApp</Text>
        </Box>
      );
    default:
      return <Fragment></Fragment>;
  }
};
