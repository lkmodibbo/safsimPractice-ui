import { Box, Text } from '@flexisaf/flexibull2';
import moment from 'moment';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';

const PrintHeader = ({ className }) => {
  const schoolInfo = useSelector(selectSchoolInfo);

  return (
    <Box className="school-info">
      <Box className="school-info-left">
        <img src={schoolInfo?.basic_school_information_dto.logo} />
        <Text bold block>
          {schoolInfo?.basic_school_information_dto.school_name && (
            <>
              {schoolInfo?.basic_school_information_dto.school_name}
              <br />
            </>
          )}
        </Text>
        <Text bold block>
          {className && (
            <>
              {className}
              <br />
            </>
          )}
        </Text>
      </Box>
      <Box className="school-info-right">
        <Text>Date:</Text>
        <Text bold block>
          {moment(new Date()).format('Do MMM YYYY, h:mm:ss a')}
        </Text>
      </Box>
    </Box>
  );
};

export default PrintHeader;
