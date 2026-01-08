import { Avatar, Box, Button, PageTitle, Text } from '@flexisaf/flexibull2';

import Currency from 'components/Currency';
import { Theme } from 'config/theme';
import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import useSchoolType from 'general-hooks/useSchoolType';
import moment from 'moment';
import useActivityGet from 'pages/safsims-configuration/notification/hooks/useActivityGet';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCurrentSession,
  selectCurrentTerm,
  selectCurrentTermDescription,
  selectTermStartDate,
} from 'redux/configuration/selector';
import { selectCurrentUser } from 'redux/users/selectors';
import styled from 'styled-components';
import useChildrenInvoiceSummariesGet from '../hooks/useChildrenInvoiceSummariesGet';

const StyledFragment = styled.div`
  @media print {
    display: none;
  }
`;

const ParentMobileDashboard = () => {
  const navigate = useNavigate();
  const { schoolInfo } = useSchoolInfoGet();
  const { isScoreAssessment, isProjection, isAcademicProfileActive } = useSchoolType();
  const currentUser = useSelector(selectCurrentUser);
  const currentTermName = useSelector(selectCurrentTermDescription);
  const currentSession = useSelector(selectCurrentSession);
  const currentTerm = useSelector(selectCurrentTerm);
  const termStartDate = useSelector(selectTermStartDate);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showAllFees, setShowAllFees] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAllQuickAccess, setShowAllQuickAccess] = useState(false);

  // Real data hooks
  const { activities: schoolEvents, dataLoading: eventsLoading } = useActivityGet({
    startDate: moment().format('YYYY-MM-DD'),
    endDate: moment().add(30, 'days').format('YYYY-MM-DD'),
  });
  const children = useMemo(
    () => currentUser?.linked_students?.map((item) => item.student) || [],
    [currentUser?.linked_students],
  );

  const studentIds = useMemo(() => children.map((child) => child.id), [children]);

  const { invoiceSummaries, loading: feesLoading } = useChildrenInvoiceSummariesGet({
    studentIds: studentIds || [],
  });

  // Calculate outstanding fees
  const outstandingFees = useMemo(() => {
    const total =
      invoiceSummaries?.reduce((sum, invoice) => {
        return sum + (invoice?.invoice_summary?.balance || 0);
      }, 0) || 0;

    const students = children.map((child, index) => {
      const invoice = invoiceSummaries?.find(
        (inv) => inv.invoice_summary?.student_info?.id === child.id,
      );
      const amount = invoice?.invoice_summary?.balance || 0;
      const colors = ['#FFB6C1', '#FFFFE0', '#E6E6FA', '#F0E68C', '#DDA0DD'];

      return {
        name: `${child.first_name} ${child.surname}`,
        class: `${child.class_level_name} ${child.arm_name}`,
        amount: amount,
        color: colors[index % colors.length],
        profile_picture: invoice?.invoice_summary?.student_info?.profile_picture,
      };
    });

    return { total, students };
  }, [invoiceSummaries, children]);

  // Limit displayed students to 3 initially
  const displayedStudents = useMemo(() => {
    return showAllFees ? outstandingFees.students : outstandingFees.students.slice(0, 3);
  }, [outstandingFees.students, showAllFees]);

  // Format upcoming events
  const upcomingEvents = useMemo(() => {
    return (
      schoolEvents?.map((event) => ({
        date: moment(event.start_date).format('MMM DD'),
        title: event.name,
        class: event.class_levels?.map((level) => level.name).join(', ') || 'All Classes',
      })) || []
    );
  }, [schoolEvents]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate term progress using real term data
  const termStart = termStartDate ? new Date(termStartDate) : new Date('2025-09-06');
  const termEnd = currentTerm?.value?.end_date
    ? new Date(currentTerm.value.end_date)
    : new Date('2025-12-12');
  const today = new Date();
  const totalDays = Math.ceil((termEnd.getTime() - termStart.getTime()) / (1000 * 60 * 60 * 24));
  const elapsedDays = Math.ceil((today.getTime() - termStart.getTime()) / (1000 * 60 * 60 * 24));
  const progressPercentage = Math.min(Math.max((elapsedDays / totalDays) * 100, 0), 100);

  // Session tracker logic
  const totalBars = 40;
  const activeBars = Math.round((progressPercentage / 100) * totalBars);
  const startDate = termStart.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const endDate = termEnd.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const todayFormatted = currentTime.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const menuItems = [
    {
      name: 'parent-school-fees',
      icon: 'saf-receipt-item',
      label: 'School Fees',
      navlink: '/school-fees',
      privilege: true,
    },
    {
      name: 'parent-student-result',
      icon: 'saf-medal',
      label: 'Results',
      navlink: '/student-result',
      privilege: isScoreAssessment,
    },
    {
      name: 'parent-student-result',
      icon: 'saf-medal',
      label: 'Progress Report',
      navlink: '/projection-result',
      privilege: isProjection,
    },
    {
      name: 'parent-student-result',
      icon: 'saf-note-2',
      label: 'Performance Results',
      navlink: '/performance-result',
      privilege: isProjection || isAcademicProfileActive,
    },
    {
      name: 'parent-student-attendance',
      icon: 'saf-calendar-tick',
      label: 'Attendance',
      navlink: '/student-attendance',
      privilege: true,
    },
    {
      name: 'parent-transaction-history',
      icon: 'saf-layer',
      label: 'Payment History',
      navlink: '/transaction-history',
      privilege: true,
    },
    {
      name: 'parent-invoice-history',
      icon: 'saf-stickynote',
      label: 'Invoice History',
      navlink: '/invoice-history',
      privilege: true,
    },
    {
      name: 'parent-collectibles',
      icon: 'saf-bag-tick',
      label: 'Collectibles',
      navlink: '/child-collectibles',
      privilege: isScoreAssessment,
    },
    {
      name: 'timetable',
      icon: 'saf-calendar',
      label: 'Class Timetable',
      navlink: '/child-time-table',
      privilege: true,
    },
    {
      name: 'messaging-centre',
      icon: 'saf-direct-notification',
      label: 'Messaging',
      navlink: '/chat',
      privilege: true,
    },
    {
      name: 'profile',
      icon: 'saf-frame-1',
      label: 'Profile',
      navlink: '/user-profile',
      privilege: true,
    },
    {
      name: 'logout',
      icon: 'saf-logout',
      label: 'Logout',
      navlink: '',
      privilege: true,
      action: () => {
        // Add logout logic here
        navigate('/login');
      },
    },
  ].filter(({ privilege }) => privilege === true);

  // Quick Access items
  const quickAccessItems = menuItems
    .filter((item) => item.name !== 'logout')
    .map((item) => {
      const words = item.label.split(' ');
      let customLabel = words[words.length - 1];

      switch (item.label) {
        case 'Results':
          customLabel = 'Std Results';
          break;
        case 'Progress Report':
          customLabel = 'Prog Results';
          break;
        case 'Performance Results':
          customLabel = 'Perf Results';
          break;
        case 'Payment History':
          customLabel = 'Pay History';
          break;
        case 'Invoice History':
          customLabel = 'Inv History';
          break;
        default:
          customLabel = words.length > 1 ? words[words.length - 1] : item.label;
      }

      return {
        icon: item.icon,
        label: customLabel,
        color: '#383A3F',
        route: item.navlink,
        privilege: item.privilege,
      };
    });

  return (
    <>
      <Box style={{ padding: '0px 16px' }}>
        <PageTitle>
          <Box display="flex" style={{ gap: '8px', alignItems: 'center' }}></Box>
        </PageTitle>
        <StyledFragment
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'start',
            gap: '12px',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <Box
            width="40px"
            height="40px"
            style={{
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {schoolInfo?.basic_school_information_dto?.logo ? (
              <img
                src={schoolInfo.basic_school_information_dto.logo}
                alt={`${schoolInfo.basic_school_information_dto.school_name} logo`}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            ) : (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#ccc',
                  color: '#fff',
                  fontWeight: 'bold',
                  borderRadius: '50%',
                  width: '32px',
                  height: '32px',
                  fontSize: '14px',
                }}
              >
                {schoolInfo?.basic_school_information_dto?.school_name
                  ?.match(/\b\w/g)
                  ?.join('')
                  ?.toUpperCase()}
              </span>
            )}
          </Box>
          <Box
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              margin: 0,
              padding: 0,
            }}
          >
            <Text
              style={{
                margin: 0,
                padding: 0,
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: '10px',
                lineHeight: '100%',
                letterSpacing: '0%',
                color: '#6C6C89',
              }}
            >
              {schoolInfo?.basic_school_information_dto?.school_name}
            </Text>
            <Text
              size="12px"
              style={{
                fontWeight: 600,
                fontStyle: 'normal',
                fontSize: '10px',
                color: '#383A3F',
              }}
            >
              Welcome, {currentUser?.first_name} {currentUser?.surname}
            </Text>
          </Box>
        </StyledFragment>
        <Box>
          {/* Session Tracker */}
          <Box background="white" pad="20px 20px 0 20px" margin="0 0 12px 0">
            <Box
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                margin: '0 0 15px 0',
              }}
            >
              <Text size="14px" bold color="#383A3F">
                {currentSession}, {currentTermName}
              </Text>
              <Text size="12px" color="#9D9DB7">
                Today <Text color="#383A3F">{todayFormatted}</Text>
              </Text>
            </Box>
            {/* Progress Bar */}
            <Box display="flex" justify="between" align="center" style={{ width: '100%' }}>
              {Array.from({ length: totalBars }, (_, i) => (
                <Box
                  key={i}
                  width="8.5px"
                  height="40px"
                  round="126px"
                  background={i < activeBars ? Theme.PrimaryColor : '#DADAE4'}
                  style={{
                    elevation: 2,
                    margin: '0.5px',
                    border: '0.1px solid #DADAE4',
                    boxShadow:
                      '0px 0.98px 1.08px 0px #BEBEBE40, inset 0px 0.98px 1.28px 0px #0000001C',
                  }}
                />
              ))}
            </Box>

            <Box
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 0 15px 0',
              }}
            >
              <Text size="12px" color={Theme.PrimaryColor} style={{ fontWeight: '400' }}>
                {startDate}
              </Text>
              <Text size="12px" color="#9D9DB7" style={{ fontWeight: '400' }}>
                {endDate}
              </Text>
            </Box>
          </Box>
        </Box>
        {/* Menu Cards */}
        <Box pad="0 20px" style={{ gap: '0px' }}>
          <Box display="flex" justify="between" align="center" style={{ gap: '12px' }}>
            <Box
              width="calc(50% - 6px)"
              height="135px"
              background="#E4FFFB"
              pad="12px"
              round="12px"
              style={{ border: '1px solid #E9ECEF', boxSizing: 'border-box' }}
            >
              <Box display="flex" align="center" gap="14px" margin="0 0 8px 0">
                <Box
                  width="32px"
                  height="32px"
                  background="rgba(44, 218, 157, 0.1)"
                  round="8px"
                  style={{ display: 'flex', alignItems: 'left', justifyContent: 'left' }}
                >
                  <i
                    className="saf-calendar-1"
                    style={{ color: '#2CDA9D', fontSize: '16px', paddingTop: '8px' }}
                  />
                </Box>
                <Text size="24px" bold color="#383A3F">
                  {upcomingEvents.length}
                </Text>
              </Box>
              <Text size="12px" bold style={{ textAlign: 'left', display: 'block' }}>
                Upcoming Events
              </Text>
              <Text
                size="10px"
                color="#6C757D"
                style={{ textAlign: 'left', paddingTop: '16px', display: 'block' }}
              >
                Next 30 days
              </Text>
            </Box>

            <Box
              width="calc(50% - 6px)"
              height="135px"
              background="#EFEDFC"
              pad="12px"
              round="12px"
              style={{ border: '1px solid #E9ECEF', boxSizing: 'border-box' }}
            >
              <Box display="flex" align="center" gap="8px" margin="0 0 8px 0">
                <Box
                  width="32px"
                  height="32px"
                  background="rgba(190, 126, 252, 0.1)"
                  round="8px"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <i
                    className="saf-profile-circle"
                    style={{ color: '#BE7EFC', fontSize: '16px' }}
                  />
                </Box>
                <Text size="24px" bold color="#383A3F">
                  {currentUser?.linked_students.length}
                </Text>
              </Box>
              <Text
                size="12px"
                bold
                style={{ textAlign: 'left', display: 'block', paddingTop: '8px' }}
              >
                Your kids
              </Text>
            </Box>
          </Box>
        </Box>

        {/* Quick Access */}
        {/* Quick Access */}
        <Box pad="20px 20px 20px 20px">
          <Box display="flex" align="center" gap="10px" margin="0 0 16px 0">
            <i className="saf-element-plus" style={{ color: '#383A3F', fontSize: '20px' }} />
            <Text size="18px" bold color="#383A3F">
              Quick Access
            </Text>
          </Box>
          <Box
            style={{
              width: '100%',
              gap: '24px',
              margin: '0 auto 0 20px', // Shift start slightly right
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            {(showAllQuickAccess ? quickAccessItems : quickAccessItems.slice(0, 3)).map(
              (item, index) => (
                <Box
                  key={index}
                  display="flex"
                  style={{
                    background: 'none',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '0',
                    width: '56px',
                    height: '72px',
                    margin: '0',
                    flex: 'none',
                    border: 'none',
                    padding: '0',
                    cursor: 'pointer',
                  }}
                  onClick={() => navigate(item.route)}
                >
                  <Box
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      border: '1px solid #D8D8E3',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '4px',
                      background: '#fff',
                      flexShrink: '0',
                    }}
                  >
                    <i className={item.icon} style={{ color: item.color, fontSize: '24px' }} />
                  </Box>
                  <Text
                    size="11px"
                    color="#383A3F"
                    style={{
                      fontWeight: 500,
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      lineHeight: '1',
                      marginTop: '4px',
                    }}
                  >
                    {item.label}
                  </Text>
                </Box>
              ),
            )}
            {!showAllQuickAccess && (
              <Box
                display="flex"
                style={{
                  background: 'none',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '0',
                  width: '56px',
                  height: '72px',
                  margin: '0',
                  flex: 'none',
                  border: 'none',
                  padding: '0',
                  cursor: 'pointer',
                }}
                onClick={() => setShowAllQuickAccess(true)}
              >
                <Box
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '1px solid #D8D8E3',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '4px',
                    background: '#fff',
                    flexShrink: '0',
                  }}
                >
                  <i className="saf-element-plus" style={{ color: '#383A3F', fontSize: '24px' }} />
                </Box>
                <Text
                  size="11px"
                  color="#383A3F"
                  style={{
                    fontWeight: 500,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    lineHeight: '1',
                    marginTop: '4px',
                  }}
                >
                  View More
                </Text>
              </Box>
            )}
            {showAllQuickAccess && (
              <Box
                display="flex"
                style={{
                  background: 'none',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '0',
                  width: '56px',
                  height: '72px',
                  margin: '0',
                  flex: 'none',
                  border: 'none',
                  padding: '0',
                  cursor: 'pointer',
                }}
                onClick={() => setShowAllQuickAccess(false)}
              >
                <Box
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: '1px solid #D8D8E3',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '4px',
                    background: '#fff',
                    flexShrink: '0',
                  }}
                >
                  <i className="saf-minus-square" style={{ color: '#383A3F', fontSize: '24px' }} />
                </Box>
                <Text
                  size="11px"
                  color="#383A3F"
                  style={{
                    fontWeight: 500,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    lineHeight: '1',
                    marginTop: '4px',
                  }}
                >
                  View Less
                </Text>
              </Box>
            )}
          </Box>
        </Box>
        {/* Payment Summary Card */}
        {outstandingFees.total > 0 && (
          <Box pad="0 20px 20px 20px">
            <Box background="white" pad="20px" round="12px" style={{ border: '1px solid #E9ECEF' }}>
              <Box display="flex" align="center" gap="8px" margin="0 0 16px 0">
                <i className="saf-receipt-item" style={{ color: '#6C757D', fontSize: '16px' }} />
                <Text size="16px" bold>
                  Outstanding Fees
                </Text>
              </Box>

              <Box margin="0 0 16px 0">
                <Text size="25px" bold color="#DC3545" style={{ margin: '10px' }}>
                  <Currency amount={outstandingFees.total} showRoundedOnMobile />
                </Text>
                <Text size="12px" color="#6C757D">
                  This term
                </Text>
              </Box>

              <Box
                height="2px"
                background="repeating-linear-gradient(to right, #6C757D 0px, #6C757D 4px, transparent 4px, transparent 8px)"
                margin="16px 0"
              />
              {displayedStudents.map((student, index) => {
                return (
                  <Box
                    key={index}
                    display="flex"
                    align="center"
                    justify="between"
                    pad="16px 0"
                    style={{
                      borderBottom:
                        index < displayedStudents.length - 1 ? '1px solid #E9ECEF' : 'none',
                      width: '100%',
                      padding: '16px 0',
                      margin: 0,
                    }}
                  >
                    <Box
                      display="flex"
                      align="center"
                      style={{ gap: '12px', minWidth: 0, flex: 1 }}
                    >
                      <Box
                        width="40px"
                        height="40px"
                        background={student.color}
                        round="100%"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '100%',
                          overflow: 'hidden',
                        }}
                      >
                        {student.profile_picture && (
                          <Avatar
                            src={student.profile_picture}
                            round
                            size="40px"
                            name={student.name}
                          />
                        ) : (
                          <Text size="16px" bold color="#FFFFFF">
                            {student.name?.charAt(0)?.toUpperCase() || '?'}
                          </Text>
                        )}
                      </Box>
                      <Box
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          minWidth: 0,
                          textAlign: 'justify',
                        }}
                      >
                        <Text
                          size="14px"
                          bold
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            textAlign: 'justify',
                          }}
                        >
                          {student.name}
                        </Text>
                        <Text
                          size="12px"
                          color="#6C757D"
                          style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            textAlign: 'left',
                          }}
                        >
                          {student.class}
                        </Text>
                      </Box>
                    </Box>
                    <Text
                      size="14px"
                      bold
                      color={student.amount > 0 ? '#DC3545' : '#28A745'}
                      style={{ minWidth: '90px', textAlign: 'right' }}
                    >
                      <Currency amount={student.amount} />
                    </Text>
                  </Box>
                );
              })}

              <Box display="flex" gap="8px" style={{ marginTop: '16px', width: '100%' }}>
                <Button
                  pad="12px"
                  round="10px"
                  color="#FFFFFF"
                  onClick={() => navigate('/school-fees')}
                  style={{
                    flex: '0 0 72%',
                    width: '72%',
                    background: '#0066F5',
                    wrap: 'nowrap',
                    fontweight: 'bold',
                  }}
                >
                  Make payment <Currency amount={outstandingFees.total} showRoundedOnMobile />
                </Button>
                <Button
                  pad="12px"
                  round="10px"
                  style={{
                    background: '#FFFFFF',
                    color: '#525866',
                    border: '1px solid #E9ECEF',
                    flex: '0 0 28%',
                    width: '28%',
                    wrap: 'nowrap',
                  }}
                  onClick={() => setShowAllFees(!showAllFees)}
                >
                  <Text size="14px" bold>
                    {showAllFees ? ' less' : 'View all'}
                  </Text>
                </Button>
              </Box>
            </Box>
          </Box>
        )}

        <Box pad="0 20px 20px 20px">
          <Box
            display="flex"
            justify="between"
            align="center"
            style={{ width: '100%', marginBottom: '12px' }}
          >
            <Box display="flex" align="center" gap="8px">
              <i className="saf-calendar-1" style={{ color: '#383A3F', fontSize: '20px' }} />
              <Text size="18px" bold color="#383A3F">
                Upcoming Events
              </Text>
            </Box>
            <Text
              size="15px"
              color="#949EB7"
              style={{ cursor: 'pointer', marginLeft: 'auto', fontWeight: 500 }}
            >
              View All
            </Text>
          </Box>
          <Box
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '16px',
              overflowX: 'auto',
              paddingBottom: '2px',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {upcomingEvents.map((event, index) => (
              <Box
                key={index}
                style={{
                  minWidth: '240px',
                  maxWidth: '240px',
                  background: '#fff',
                  borderRadius: '16px',
                  boxShadow: '0px 4px 16px 0px #0000000A',
                  border: '1px solid #F1F1F1',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: '16px',
                  gap: '16px',
                }}
              >
                <Box
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '12px',
                  }}
                >
                  <Box
                    style={{
                      background: '#F5F7FA',
                      borderRadius: '8px',
                      width: '48px',
                      height: '48px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '0',
                    }}
                  >
                    <Text
                      size="10px"
                      color="#949EB7"
                      style={{ fontWeight: 600, marginBottom: '2px', letterSpacing: 0 }}
                    >
                      {event.date.split(' ')[0]}
                    </Text>
                    <Text size="16px" bold color="#0066F5" style={{ lineHeight: 1 }}>
                      {event.date.split(' ')[1]}
                    </Text>
                  </Box>
                </Box>
                <Box style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                  <Box
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '2px',
                    }}
                  >
                    <Box
                      style={{
                        width: '8px',
                        height: '8px',
                        background: '#DC3545',
                        borderRadius: '50%',
                      }}
                    />
                    <Text
                      size="14px"
                      bold
                      color="#383A3F"
                      style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {event.title}
                    </Text>
                  </Box>
                  <Text
                    size="12px"
                    color="#6C757D"
                    style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {event.class}
                  </Text>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default ParentMobileDashboard;
