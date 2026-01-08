import { Badge, Box, Tag, Text } from '@flexisaf/flexibull2';
import { MessageChannelDto, MessageRecipient } from 'generated';
import { lighten } from 'polished';
import { Fragment } from 'react';
import styled from 'styled-components';

import { Theme } from 'config/theme';

export const renderEmailList = (recipients: MessageRecipient[], max?: number) => {
  const maxDisplay = max ? max : 2;
  let newList = recipients.sort((a, b) => {
    if (a.type === 'GROUP') {
      return -1;
    } else return 1;
  });

  const capitalizeWords = (str) => {
    return str
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const remainTags = recipients.length - maxDisplay;
  if (remainTags > 0) {
    newList = newList.slice(0, maxDisplay);
  }

  const renderTags = newList?.map((recipient, recipient_index) => {
    switch (recipient.type) {
      case 'NUMBER':
        return (
          <Tag
            key={recipient_index}
            solid
            spaceRight
            color={Theme.PrimaryGreen}
            style={{
              borderRadius: Theme.SecondaryRadius,
              padding: '0 5px',
              margin: '2px',
            }}
          >
            <Text>
              <i className="saf-whatsapp" />
              {recipient?.value.replace('_', ' ')}
            </Text>
          </Tag>
        );

      case 'EMAIL':
        return (
          <Tag
            key={recipient_index}
            solid
            spaceRight
            color={Theme.PrimaryBlue}
            style={{
              borderRadius: Theme.SecondaryRadius,
              padding: '0 5px',
              margin: '2px',
            }}
          >
            <Text style={{ fontWeight: '300' }}>
              <i className="saf-sms-star" />
              {recipient?.value.replace('_', ' ')}
            </Text>
          </Tag>
        );

      // case 'IN_APP':
      //   return (
      //     <Tag
      //       key={recipient_index}
      //       solid
      //       spaceRight
      //       color={Theme.SecondaryColor}
      //       style={{
      //         borderRadius: Theme.SecondaryRadius,
      //         padding: '0 5px',
      //         margin: "2px",
      //       }}
      //     >
      //       <Text>
      //         <i className="saf-direct-notification" />
      //         {recipient?.value.replace('_', ' ')}
      //       </Text>
      //     </Tag>
      //   );
      case 'GROUP':
        return (
          <Tag
            key={recipient_index}
            solid
            spaceRight
            color={Theme.PrimaryBorderColor}
            style={{
              borderRadius: Theme.SecondaryRadius,
              padding: '0 5px',
              margin: '2px',
            }}
          >
            <Text color={Theme.PrimaryFontColor} style={{ textTransform: 'capitalize' }}>
              <i className="saf-people" style={{ fontSize: '14px' }} />
              {capitalizeWords(recipient?.value.replace('_', ' '))}
            </Text>
          </Tag>
        );
      default:
        break;
    }
  });

  return (
    <Fragment>
      {renderTags}{' '}
      {remainTags > 0 ? (
        <Tag
          key={'remaining'}
          solid
          spaceRight
          color={Theme.PrimaryBorderColor}
          style={{
            borderRadius: '100%',
            width: '30px',
            height: '30px',
            padding: '0 5px',
          }}
        >
          <Text color={Theme.PrimaryFontColor}>+{remainTags}</Text>
        </Tag>
      ) : null}
    </Fragment>
  );
};

export const renderNotificationStatus = (status: string): JSX.Element => {
  switch (status) {
    case 'ACTIVE':
      return <Badge color={Theme.PrimaryGreen} label="Active" />;
    case 'INACTIVE':
      return <Badge color={Theme.PrimaryRed} label="Inactive" />;
    case 'SENT':
      return <Badge color={Theme.PrimaryGreen} label="Sent" />;
    default:
      return <Fragment></Fragment>;
  }
};

export const renderChannelList = (channels: MessageChannelDto[]) => {
  return channels?.map((item, itemIndex) => {
    switch (item.name) {
      case 'EMAIL':
        return (
          <Box key={itemIndex} style={{ display: 'flex', alignItems: 'center' }}>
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
          <Box key={itemIndex} style={{ display: 'flex', alignItems: 'center' }}>
            <i
              className="saf-whatsapp"
              title="WhatsAPP Channel"
              style={{ fontSize: '20px', margin: '2px', color: Theme.PrimaryGreen }}
            />
            <Text>WhatsApp</Text>
          </Box>
        );
      case 'IN_APP':
        return (
          <Box key={itemIndex} style={{ display: 'flex', alignItems: 'center' }}>
            <i
              className="saf-direct-notification"
              title="In App Channel"
              style={{ fontSize: '20px', margin: '2px', color: Theme.SecondaryColor }}
            />
            <Text>In app</Text>
          </Box>
        );
      case 'SMS':
        return (
          <Box key={itemIndex} style={{ display: 'flex', alignItems: 'center' }}>
            <i
              className="saf-message-text"
              title="SMS Channel"
              style={{ fontSize: '20px', margin: '2px', color: Theme.SecondaryColor }}
            />
            <Text>SMS</Text>
          </Box>
        );
      default:
        break;
    }
  });
};

export const SpeechBubble = styled.div`
  width: 100%;
  margin: 50px auto;
  background-color: ${lighten(0.28, Theme.PrimaryGrey)};
  border: 1px solid ${Theme.PrimaryBorderColor};
  border-radius: ${Theme.SecondaryRadius};
  padding: 20px;
  text-align: center;
  font-weight: 900;
  position: relative;
  color: ${Theme.PrimaryFontColor};

  &::before {
    content: '';
    width: 0px;
    height: 0px;
    position: absolute;
    border-left: 10px solid transparent;
    border-right: 10px solid transparent;
    border-top: 10px solid ${Theme.PrimaryBorderColor};
    border-bottom: 10px solid transparent;
    right: 50%;
    bottom: -20px;
  }
`;
