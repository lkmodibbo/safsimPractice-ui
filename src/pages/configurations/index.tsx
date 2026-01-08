/* eslint-disable prettier/prettier */
import { Box, Grid, PageTitle, Spacer, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import usePermissions from 'general-hooks/usePermissions';
import useSchoolType from 'general-hooks/useSchoolType';
import { lighten } from 'polished';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { PRIVILEGES } from 'utils/privileges';

const ConfigLinkWrapper = styled(Box)`
  padding: 10px;
  cursor: pointer;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px solid ${Theme.PrimaryBorderColor};
  background-color: ${Theme.PrimaryWhite};
  transition: background-color 0.5s, box-shadow 0.5s;

  &:hover {
    background: linear-gradient(90deg, rgba(216, 30, 91, 0.15) 0%, rgba(63, 140, 247, 0.15) 100%);
    box-shadow: 0px 10px 12px ${lighten(0.25, Theme.PrimaryGrey)};
  }

  & i {
    background: -webkit-linear-gradient(90deg, #d81e5b, #3f8cf7);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
`;

const ConfigLinkBox = (props) => {
  return (
    <ConfigLinkWrapper {...props}>
      <Box>
        {' '}
        <Text size={Theme.H5}>
          <i className={props.iconName} />
        </Text>
      </Box>
      <Spacer space={5} />
      <Box>
        <Grid default="auto max-content" alignItems="center" gap="40px">
          <Text color={Theme.PrimaryFontColor} style={{ fontWeight: '500' }}>
            {props.title}
          </Text>
          <Text size="14px" color={Theme.PrimaryGrey}>
            <span className="saf-arrow-right-1" />
          </Text>
        </Grid>
      </Box>
    </ConfigLinkWrapper>
  );
};

const DividerWrapper = styled.p`
  width: ${(props) => (props.width ? props.width : '30%')};
  text-align: left;
  border-bottom: 1px solid ${Theme.PrimaryBorderColor};
  line-height: 0.1em;
  margin: 10px 0 20px;

  & span {
    background: #fff;
    padding: 0 10px;
    color: ${Theme.PrimaryFontColor};
    font-size: 14px;
  }
`;

const Divider = (props) => {
  return (
    <DividerWrapper {...props}>
      <span>{props.text}</span>
    </DividerWrapper>
  );
};

// Define the structure of each config item
interface ConfigItem {
  name: string;
  icon: string;
  link: string;
  privilege: boolean;
}

// Define the structure of each group section
interface ConfigGroup {
  group: string;
  list: ConfigItem[];
}

const ConfigurationPage = () => {
  const history = useNavigate();
  const { isProjection } = useSchoolType();

  // ####### S T A R T   :  P E R M I S S I O N
  const { checkPermission } = usePermissions();
  const sessionView_P = useMemo(
    () => checkPermission([PRIVILEGES.SESSION_VIEW, PRIVILEGES.TERM_VIEW]),
    [checkPermission],
  );
  const generalSettings_P = useMemo(
    () => checkPermission(PRIVILEGES.MANAGE_SETTINGS),
    [checkPermission],
  );
  const feeSettings_P = useMemo(
    () =>
      checkPermission([
        PRIVILEGES.FEES_SETTINGS,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW2,
        PRIVILEGES.INVOICE_TEMPLATE_VIEW3,
      ]),
    [checkPermission],
  );
  const classLevelView_P = useMemo(
    () => checkPermission(PRIVILEGES.CLASS_LEVEL_VIEW),
    [checkPermission],
  );
  const classArmView_P = useMemo(
    () => checkPermission([PRIVILEGES.ARM_CREATE, PRIVILEGES.ARM_EDIT, PRIVILEGES.ARM_DELETE]),
    [checkPermission],
  );
  const subjectView_P = useMemo(
    () => checkPermission([PRIVILEGES.SUBJECT_CONFIG_VIEW, PRIVILEGES.SUBJECT_GROUP_CONFIG_VIEW]),
    [checkPermission],
  );
  const calendarView_P = useMemo(
    () => checkPermission(PRIVILEGES.CALENDAR_VIEW),
    [checkPermission],
  );
  const performanceConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.CONFIG_PERFORMANCE),
    [checkPermission],
  );
  const attendaceConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.CONFIG_ATTENDANCE),
    [checkPermission],
  );
  const reportTemplateConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.CONFIG_REPORT_TEMPLATE),
    [checkPermission],
  );

  const IDcardView_P = useMemo(
    () => checkPermission([PRIVILEGES.ID_SETUP, PRIVILEGES.ID_DISTRIBUTION]),
    [checkPermission],
  );
  const messageConfigView_P = useMemo(
    () => checkPermission(PRIVILEGES.CONFIG_SMS),
    [checkPermission],
  );

  const inventorySettingsView_P = useMemo(
    () => checkPermission([PRIVILEGES.INVENTORY_CATEGORY_VIEW, PRIVILEGES.INVENTORY_ITEM_VIEW]),
    [checkPermission],
  );
  const chartOfAccountsView_P = useMemo(
    () => checkPermission([PRIVILEGES.EXPENSE_CATEGORY_VIEW, PRIVILEGES.ASSET_CATEGORY_VIEW]),
    [checkPermission],
  );
  const expenseItemsView_P = useMemo(
    () => checkPermission(PRIVILEGES.EXPENSE_ITEM_VIEW),
    [checkPermission],
  );

  const bankView_P = useMemo(() => checkPermission(PRIVILEGES.BANK_CREATE), [checkPermission]);
  // ####### E N D   :  P E R M I S S I O N

  const configList: ConfigGroup[] = [
    {
      group: 'General',
      list: [
        {
          name: 'Sessions & Terms',
          icon: 'saf-24-support',
          link: '/sessions-and-terms',
          privilege: sessionView_P,
        },
        {
          name: 'School Information',
          icon: 'saf-security-user',
          link: '/school-information',
          privilege: generalSettings_P,
        },
        {
          name: 'Class Levels',
          icon: 'saf-level',
          link: '/class-level',
          privilege: classLevelView_P,
        },
        {
          name: 'Class Arms',
          icon: 'saf-data',
          link: '/arms',
          privilege: classArmView_P,
        },
        {
          name: 'School Calendar',
          icon: 'saf-calendar-1',
          link: '/school-calendar',
          privilege: calendarView_P,
        },
      ].filter((x) => x.privilege),
    },
    {
      group: 'Finance',
      list: [
        {
          name: 'Payment Settings',
          icon: 'saf-bank',
          link: '/system-settings',
          privilege: bankView_P,
        },
        {
          name: 'Fees Configuration',
          icon: 'saf-security-card',
          link: '/fees-configuration',
          privilege: feeSettings_P,
        },
        {
          name: 'Chart of Accounts',
          icon: 'saf-add-section',
          link: '/chart-of-accounts',
          privilege: chartOfAccountsView_P,
        },
        {
          name: 'Expense Items',
          icon: 'saf-scroll-1',
          link: '/expense-items',
          privilege: expenseItemsView_P,
        },
        {
          name: 'Inventory Settings',
          icon: 'saf-list-done',
          link: '/inventory-settings',
          privilege: inventorySettingsView_P,
        },
        {
          name: 'Payroll Settings',
          icon: 'saf-list-done',
          link: '/payroll-config',
          privilege: bankView_P,
        },
      ].filter((x) => x.privilege),
    },
    {
      group: 'Academics',
      list: [
        {
          name: 'Subjects',
          icon: 'saf-task',
          link: '/subjects',
          privilege: subjectView_P,
        },
        {
          name: 'Performance Configuration',
          icon: 'saf-setting-3',
          link: '/performance-config',
          privilege: performanceConfigView_P,
        },
        {
          name: 'Report Templates',
          icon: 'saf-element-4',
          link: '/templates',
          privilege: reportTemplateConfigView_P,
        },
        {
          name: 'Promotions',
          icon: 'saf-ranking-1',
          link: '/promotions',
          privilege: performanceConfigView_P,
        },
        {
          name: 'Exam',
          icon: 'saf-save-2',
          link: '/configurations/examination',
          privilege: performanceConfigView_P,
        },
        {
          name: 'Attendance',
          icon: 'saf-calendar',
          link: '/configuration/attendance',
          privilege: attendaceConfigView_P,
        },
        {
          name: 'ID Card',
          icon: 'saf-card-pos',
          link: '/id-card',
          privilege: IDcardView_P,
        },
      ].filter((x) => x.privilege),
    },
    {
      group: 'Others',
      list: [
        {
          name: 'Messaging',
          icon: 'saf-message-text',
          link: '/configuration/messaging',
          privilege: messageConfigView_P,
        },
        {
          name: 'Login History',
          icon: 'saf-security-time',
          link: '/login-history',
          privilege: generalSettings_P,
        },
      ].filter((x) => x.privilege),
    },
  ];
  return (
    <Box pad="30px 36px">
      <PageTitle>
        <Text size={Theme.H6}> Configurations </Text>
      </PageTitle>

      {configList?.map((group, index) => {
        if (group?.list?.length < 1) {
          return null;
        }
        return (
          <Box pad="10px 0" key={index}>
            <Divider text={group?.group} />
            <Box display="flex" style={{ marginTop: '20px', flexWrap: 'wrap', gap: '30px' }}>
              {group?.list?.map((item, itemIndex) => (
                <ConfigLinkBox
                  key={`${group?.group}-${itemIndex}`}
                  iconName={item?.icon}
                  title={item?.name}
                  onClick={() => history(item?.link)}
                />
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default ConfigurationPage;
