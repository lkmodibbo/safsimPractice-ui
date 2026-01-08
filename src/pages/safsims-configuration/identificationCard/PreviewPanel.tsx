import { QRCodeSVG } from 'qrcode.react';
import React from 'react';

import { IDCardData } from './IDCardBuilder';

import { Box, Text } from '@flexisaf/flexibull2';

import ID_PATTERN from 'assets/id-pattern-main.svg';
import Logo from 'assets/safsims.svg';
import { Theme } from 'config/theme';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import { nameOrder } from 'utils/utils';

interface Props {
  data: IDCardData;
  profile?: any;
}

const dummyUserDto = {
  active_status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
  arm_name: 'A',
  class_level_id: 'class_level_id',
  class_level_name: 'Primary 3',
  first_name: 'Michael',
  gender: 'MALE' as 'FEMALE' | 'MALE' | 'UNDEFINED',
  id: '91f848c5-23c8-4812-8ec7-fee5e3335a02',
  other_names: 'Ifeanyi',
  profile_pic: undefined,
  student_id: 'STD/002',
  surname: 'Ijeh',
};

const dummyStaffDto = {
  id: '91f848c5-23c8-4812-8ec7-fee5e3335a02',
  staff_id: 'STF/0001',
  first_name: 'Michael',
  surname: 'Ijeh',
  other_names: 'Ifeanyi',
  profile_pic: undefined,
  position: 'Head Teacher',
  staff_type: 'ACADEMIC',
};

export const BackCard = ({ data }: Props) => {
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);

  const schoolName = data?.backOptions?.includes(`{{ school_name }}`)
    ? basic_school_information_dto?.school_name
    : null;
  const schoolLogo = data?.backOptions?.includes(`{{ school_logo }}`)
    ? basic_school_information_dto?.logo
    : null;

  const schoolEmail = data?.backOptions?.includes(`{{ school_contact }}`)
    ? basic_school_information_dto?.support_email
    : null;
  const schoolPhone = data?.backOptions?.includes(`{{ school_contact }}`)
    ? basic_school_information_dto?.support_phone_number
    : null;

  const schoolAddress = data?.backOptions?.includes(`{{ school_address }}`)
    ? basic_school_information_dto?.address
    : null;

  return (
    <div
      style={{
        width: '350px',
        height: '470px',
        borderRadius: '10px',
        backgroundColor: 'white',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'Arial, sans-serif',
        boxShadow: '0 4px 14px #00000026',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ textAlign: 'center', zIndex: '1', padding: '20px' }}>
        <Box display="flex" style={{ height: '200px' }}>
          {schoolLogo ? (
            <img
              src={schoolLogo}
              alt="Student"
              style={{
                width: '108px',
                height: '108px',
                borderRadius: '6px',
                objectFit: 'cover',
                margin: 'auto',
              }}
            />
          ) : (
            <div
              style={{
                width: '108px',
                height: '108px',
                borderRadius: '6px',
                backgroundColor: Theme.PrimaryColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                margin: 'auto',
                color: '#FFF',
              }}
            >
              I
            </div>
          )}
        </Box>

        {schoolName ? (
          <Text
            bold
            size="18px"
            color="#383A3F"
            block
            style={{ padding: '5px', textAlign: 'center' }}
          >
            {schoolName}
          </Text>
        ) : null}

        {schoolAddress ? (
          <Text size="12px" color={'#383A3F'} block style={{ padding: '5px', textAlign: 'center' }}>
            {schoolAddress ? <span>{schoolAddress}</span> : null}
          </Text>
        ) : null}

        {schoolEmail ? (
          <Text size="12px" color={'#383A3F'} block style={{ padding: '5px', textAlign: 'center' }}>
            {schoolEmail ? <span>{schoolEmail}</span> : null}
          </Text>
        ) : null}

        {schoolPhone ? (
          <Text size="12px" color={'#383A3F'} block style={{ padding: '5px', textAlign: 'center' }}>
            {schoolPhone ? <span>{schoolPhone}</span> : null}
          </Text>
        ) : null}
      </div>

      <div
        style={{
          marginTop: 'auto',
          height: '120px',
          background: data?.back_color,
          position: 'relative',
          padding: '10px',
          width: '100%',
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        <img src={ID_PATTERN} style={{ position: 'absolute', top: '-115px', opacity: '0.3' }} />
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '12px',
            color: '#666',
            background: '#FFF',
            margin: 'auto auto 10px auto',
            zIndex: '1',
            width: 'fit-content',
            padding: '4px 6px',
            borderRadius: '20px',
            gap: '10px',
          }}
        >
          <span>Powered by</span> <img src={Logo} height="20px" />{' '}
        </span>
      </div>
    </div>
  );
};

export const FrontCard = ({ data, profile }: Props) => {
  const studentName =
    profile && data?.frontOptions?.includes(`{{ student_name }}`)
      ? nameOrder({ data: profile })
      : null;
  const studentRegNo =
    profile && data?.frontOptions?.includes(`{{ student_registration }}`)
      ? profile?.student_id
      : null;
  const studentClass =
    profile && data?.frontOptions?.includes(`{{ student_class }}`)
      ? `${profile?.class_level_name} ${profile?.arm_name}`
      : null;
  const studentPhoto =
    profile && data?.frontOptions?.includes(`{{ student_photo }}`) ? profile?.profile_pic : null;

  const staffName =
    profile && data?.frontOptions?.includes(`{{ staff_name }}`)
      ? profile?.surname || profile?.first_name || profile?.other_names
        ? `${profile?.surname ?? ''} ${profile?.first_name ?? ''} ${profile?.other_names ?? ''}`
        : profile?.staff
      : null;

  const staffId =
    profile && data?.frontOptions?.includes(`{{ staff_id }}`) ? profile?.staff_id : null;

  const staffType =
    profile && data?.frontOptions?.includes(`{{ staff_type }}`) ? profile?.staff_type : null;

  const staffPhoto =
    profile && data?.frontOptions?.includes(`{{ staff_photo }}`) ? profile?.profile_pic : null;

  const selectedPhoto = studentPhoto || staffPhoto;
  const selectedName = studentName || staffName;

  return (
    <div
      style={{
        width: '350px',
        height: '470px',
        padding: '20px',
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: 'Arial, sans-serif',
        boxShadow: '0 4px 14px #00000026',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <img src={ID_PATTERN} style={{ position: 'absolute', top: '20px' }} />
      <div style={{ textAlign: 'center', zIndex: '1' }}>
        <Box display="flex" style={{ height: '200px' }}>
          {selectedPhoto ? (
            <img
              src={selectedPhoto}
              alt="photo"
              style={{
                width: '108px',
                height: '108px',
                borderRadius: '50%',
                objectFit: 'cover',
                margin: 'auto',
              }}
            />
          ) : (
            <div
              style={{
                width: '108px',
                height: '108px',
                borderRadius: '50%',
                backgroundColor: Theme.PrimaryColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                margin: 'auto',
                color: '#FFF',
              }}
            >
              I
            </div>
          )}
        </Box>

        {selectedName ? (
          <p style={{ textAlign: 'center', fontSize: '18px', margin: 0, fontWeight: 'bold' }}>
            {selectedName}
          </p>
        ) : null}

        {(studentRegNo || studentClass || staffId) && (
          <p style={{ padding: '5px', textAlign: 'center', fontSize: '14px' }}>
            {studentRegNo && <span>{studentRegNo}</span>}
            {studentClass && <span> | {studentClass}</span>}
            {staffType && <span>{staffType}</span>}
            {staffId && <span> | {staffId}</span>}
          </p>
        )}
      </div>

      <div style={{ width: '100%', padding: '0 20px', marginBottom: '3px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <QRCodeSVG
            value={`${profile?.id}`}
            size={128}
            bgColor={'#ffffff'}
            fgColor={'#000000'}
            level={'M'}
          />
        </div>
      </div>

      <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
        <strong>
          <img src={Logo} height="20px" />{' '}
        </strong>
      </div>
    </div>
  );
};

const PreviewPanel: React.FC<Props> = ({ data }) => {
  const isStaff = data.type === 'STAFF';
  const selectedDummy = isStaff ? dummyStaffDto : dummyUserDto;

  return (
    <>
      {data?.view === 'FRONT' ? (
        <FrontCard data={data} profile={selectedDummy} />
      ) : (
        <BackCard data={data} />
      )}
    </>
  );
};

export default PreviewPanel;
