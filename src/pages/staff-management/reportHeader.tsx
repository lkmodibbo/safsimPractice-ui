import { Box, Text } from '@flexisaf/flexibull2';
import moment from 'moment';
import React from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import styled from 'styled-components';

type ReportHeaderProps = {
  headerTitle: React.ReactNode | string;
  showMotto?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

const StyledHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-around;
  padding: 10px 5px;
  margin-bottom: 20px;
  @media print {
    page-break-before: always;
  }
`;

const TitleWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
  justify-content: center;
  flex-grow: 1;
  font-size: 12px !important;
`;

const SchoolLogo = styled.img`
  border-radius: 100px;
  height: 64px;
  width: 64px;
  display: inline-block;
`;

const ReportHeader: React.FC<ReportHeaderProps> = ({ headerTitle, showMotto, ...nativeProps }) => {
  const schoolInfo = useSelector(selectSchoolInfo);
  const staffType = {
    ACADEMIC: 'ACADEMIC',
    NON_ACADEMIC: 'NON ACADEMIC',
  };
  // const getStaffType = filter && filter !== '' ? staffType[filter] : '';
  const isTitleValidElement = React.isValidElement(headerTitle);

  return (
    <StyledHeader {...nativeProps}>
      <Box className="school-info-left">
        <SchoolLogo src={schoolInfo?.basic_school_information_dto.logo} />
      </Box>
      <TitleWrapper>
        {schoolInfo?.basic_school_information_dto && (
          <>
            <Text style={{ fontWeight: 600, fontSize: '18px', textTransform: 'uppercase' }}>
              {schoolInfo.basic_school_information_dto?.school_name}
            </Text>
            {showMotto && (
              <Text style={{ fontWeight: 400, fontSize: '12px' }}>
                Motto: {schoolInfo.basic_school_information_dto?.motto}
              </Text>
            )}
            <Text style={{ fontWeight: 400, fontSize: '12px' }}>
              {schoolInfo.basic_school_information_dto?.address}, Phone:{' '}
              {schoolInfo.basic_school_information_dto?.support_phone_number}
            </Text>
            {isTitleValidElement ? (
              headerTitle
            ) : (
              <Text style={{ textTransform: 'uppercase' }}>{headerTitle}</Text>
            )}
          </>
        )}
      </TitleWrapper>
      <Text block style={{ fontWeight: 400, fontSize: '10px' }}>
        {moment(new Date()).format('Do MMM YYYY, h:mm:ss a')}
      </Text>
    </StyledHeader>
  );
};

export default ReportHeader;
