import { Box, Button, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { User } from 'generated';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

type SelectSchoolProps = {
  email: string;
  schools: User[];
};

const SelectSchool = ({ email, schools }: SelectSchoolProps) => {
  const [selectedSchool, setSelectedSchool] = useState<User>({});
  const navigate = useNavigate();
  const continueToLogin = () => {
    localStorage.setItem('userEmail', email);
    const newURL = `https:${selectedSchool?.basic_school_information_dto?.school_id}.safsims.com?em=${email}`;
    const encoded = encodeURI(newURL);
    window?.location?.replace(encoded);
  };
  return (
    <Box style={{ display: 'flex', flexDirection: 'column' }}>
      <Box pad="20px 0">
        <Text block bold size={'28px'}>
          Select Your School
        </Text>
      </Box>
      <Text>Which school do you want to sign into</Text>
      <Box style={{ margin: '25px auto', display: 'flex', gap: '10px' }}>
        <Box
          style={{
            borderRadius: '100%',
            border: '1px solid #F0F7FF',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            backgroundColor: '#F0F7FF',
            width: '30px',
            height: '30px',
            padding: 'auto',
            boxSizing: 'border-box',
          }}
        >
          <i className="saf-sms" style={{ fontSize: '16px', color: '#387adf' }} />
        </Box>

        <div>
          <Text block size={'10px'}>
            Email Address
          </Text>
          <Text size={'14px'}>{email}</Text>
        </div>
      </Box>
      <Box
        style={{
          justifyContent: 'center',
          gap: '20px',
          display: 'flex',
          flexDirection: 'row',
          marginBottom: '10px',
        }}
      >
        {schools?.map((school) => {
          const isActive = school?.id === selectedSchool?.id;

          return (
            <Box
              key={school?.id}
              onClick={() => setSelectedSchool(school)}
              width={'140px'}
              style={{
                padding: '5px 8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                border: '1px solid #ccc',
                borderRadius: '5px',
                boxSizing: 'border-box',
                cursor: 'pointer',
                borderColor: isActive ? '#0066F5' : '#ccc',
                boxShadow: isActive ? `0 1px 5px 1px ${Theme.PrimaryColor}80` : 'none',
              }}
            >
              <img
                src={school?.basic_school_information_dto?.logo}
                alt={school?.basic_school_information_dto?.school_name}
                style={{ width: '55px', height: '55px' }}
              />
              <Text
                color={isActive ? Theme.PrimaryColor : Theme.PrimaryFontColor}
                bold
                block
                style={{ marginTop: '5px', padding: '5px' }}
                size={'11px'}
              >
                {school?.basic_school_information_dto?.school_name}
              </Text>
            </Box>
          );
        })}
      </Box>
      <Button
        style={{ margin: '0 auto' }}
        disabled={!selectedSchool?.basic_school_information_dto?.school_id}
        onClick={continueToLogin}
      >
        Sign In
      </Button>
    </Box>
  );
};

export default SelectSchool;
