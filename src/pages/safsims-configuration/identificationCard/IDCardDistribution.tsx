import {
  Avatar,
  Box,
  Button,
  FlexiPagination,
  Grid,
  Input,
  Select,
  Table,
  Text,
} from '@flexisaf/flexibull2';
import { Badge } from 'components/Badge';
import { Theme } from 'config/theme';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import useStaffsGet from 'general-hooks/useStaffsGet';
import { ClassLevelDto } from 'generated';
import moment from 'moment';
import { useAllStaffGet } from 'pages/lesson-plan/hooks/useLessonPlan.service';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { selectCurrentTermDTO } from 'redux/configuration/selector';
import { SelectOptionType } from 'utils/types';
import { nameOrder } from 'utils/utils';
import { PrintCard } from './components/PrintCard';
import { useIdCard } from './hooks/useIdCard';
import { IDCardData } from './IDCardBuilder';
import { BackCard, FrontCard } from './PreviewPanel';

const columns = [
  // {
  //   key: 'S/N',
  //   title: 'S/N',
  //   width: '40px',
  // },
  {
    key: 'Classes',
    title: 'Classes',
  },
  {
    key: 'Action',
    title: 'Action',
    width: '120px',
  },
];

const staffColumns = [
  {
    title: 'Staff',
    dataIndex: 'staff',
    key: 'name',
  },
  {
    title: 'Gender',
    dataIndex: 'gender',
    key: 'gender',
  },
  {
    title: 'Staff Type',
    dataIndex: 'staff_type',
    key: 'staff_type',
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
  },
  {
    title: 'Actions',
    dataIndex: '',
    key: 'operations',
  },
];

const IDCardDistribution = () => {
  const history = useNavigate();
  const currentTerm = useSelector(selectCurrentTermDTO);
  const { loading, fetchClassInfo, classInformationList } = useClassInformationGet({});

  useEffect(() => {
    if (currentTerm?.term_id) {
      fetchClassInfo({ termId: currentTerm.term_id });
    }
  }, [currentTerm.term_id, fetchClassInfo]);

  const sortedClassLevelList = useMemo(() => {
    const list: Record<string, ClassLevelDto> = {};

    classInformationList?.forEach((item) => {
      const classLevelId = item?.class_level?.id;
      if (classLevelId && item?.arm) {
        if (list[classLevelId]) {
          list[classLevelId]?.arms?.push(item.arm);
        } else {
          list[classLevelId] = { ...item?.class_level, arms: [item?.arm] };
        }
      }
    });

    const newList = Object.values(list)
      .sort((a, b) => (a?.class_order || 0) - (b?.class_order || 0))
      .map((item) => ({
        ...item,
        arms: item?.arms?.sort((a, b) => {
          if ((a?.name || 0) > (b?.name || 0)) {
            return 1;
          }

          if ((a?.name || 0) > (b?.name || 0)) {
            return -1;
          }

          return 0;
        }),
      }));

    return newList;
  }, [classInformationList]);

  const idCardTypes = [
    { label: 'STUDENT', value: 'STUDENT_CARD' },
    { label: 'STAFF', value: 'STAFF_CARD' },
  ];

  const [idCardType, setIdCardType] = useState<SelectOptionType>({
    label: 'STUDENT',
    value: 'STUDENT_CARD',
  });

  interface StaffDetails {
    staff: string;
    id: string | undefined;
    staff_id: string | undefined;
    staff_ums_id: string | undefined;
    gender: string;
    staff_type: string;
    phone_number: string | undefined;
    longEmail: string | undefined;
    date_created: string;
    status: 'ACTIVE' | 'INACTIVE' | undefined;
    profile_pic: string;
  }

  const [staffDetails, setStaffDetails] = useState<StaffDetails | null>(null);

  const [sortConfig, setSortConfig] = useState({ key: undefined, direction: 'asc' });

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const [staffTagValue, setStaffTagValue] = useState({
    label: 'Select staff type',
    value: '',
  });
  const [statusTagValue, setStatusTagValue] = useState({
    label: 'Select status',
    value: '',
  });

  const paginated = false;

  const {
    staffContent,
    loadingStaff: loadingAllStaff,
    refetch: refetchStaff,
  } = useAllStaffGet({ paginated });

  const paginationDefault = {
    offset: 0,
    limit: 10,
  };

  const filterPayload = {
    ...paginationDefault,
    activeStatus: statusTagValue?.value as 'ACTIVE' | 'INACTIVE',
    staffType: staffTagValue?.value as 'ACADEMIC' | 'NON_ACADEMIC',
    sortBy: sortConfig.key,
    sortDir: sortConfig.direction,
  };

  const {
    staffs: listOfStaffs,
    loading: loadingStaff,
    setSearchText,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  } = useStaffsGet(filterPayload);

  const staffs = listOfStaffs.map((staff) => {
    return {
      staff: nameOrder({ data: staff }),
      id: staff.id,
      staff_id: staff.staff_id,
      staff_ums_id: staff.staff_ums_id,
      gender: staff.gender === 'MALE' ? 'M' : 'F',
      staff_type: staff.staff_type === 'ACADEMIC' ? staff.staff_type : 'NON ACADEMIC',
      phone_number: staff.phone,
      longEmail: staff?.email,
      // email: shortenEmail(staff?.email),
      date_created: moment(staff.date_created).format('YYYY-MM-DD'),
      status: staff.active_status,
      profile_pic: `${staff?.profile_pic}?id=${Date.now()}`,
    };
  });

  const allStaffs = staffContent.map((staff) => {
    return {
      staff: nameOrder({ data: staff }),
      id: staff.id,
      staff_id: staff.staff_id,
      staff_ums_id: staff.staff_ums_id,
      gender: staff.gender === 'MALE' ? 'M' : 'F',
      staff_type: staff.staff_type === 'ACADEMIC' ? staff.staff_type : 'NON ACADEMIC',
      phone_number: staff.phone,
      longEmail: staff?.email,
      // email: shortenEmail(staff?.email),
      date_created: moment(staff.date_created).format('YYYY-MM-DD'),
      status: staff.active_status,
      profile_pic: `${staff?.profile_pic}?id=${Date.now()}`,
    };
  });

  const dummy_Template = {
    back_color: '#000000',
    back_info_data: [
      { name: '{{ school_logo }}', order: 1 },
      { name: '{{ school_address }}', order: 2 },
      { name: '{{ school_contact }}', order: 3 },
      { name: '{{ school_name }}', order: 4 },
    ],
    front_color: '#0066F5',
    front_info_data: [
      { name: '{{ staff_name }}', order: 1 },
      { name: '{{ staff_photo }}', order: 2 },
      { name: '{{ staff_id }}', order: 3 },
      { name: '{{ staff_type }}', order: 4 },
    ],
    type: idCardType?.label,
  };

  const { loadingFetch, fetchAllIdCardTemplate, allTemplates } = useIdCard();
  useEffect(() => {
    fetchAllIdCardTemplate({ cardType: idCardType?.label as 'STUDENT' | 'STAFF' });
  }, [fetchAllIdCardTemplate, idCardType?.label]);

  const cardTempate =
    allTemplates?.find((item) => item?.type === idCardType?.label) ?? dummy_Template;

  const cardData: IDCardData = {
    view: 'FRONT',
    front_color: cardTempate?.front_color ?? '',
    back_color: cardTempate?.back_color ?? '',
    frontOptions: cardTempate?.front_info_data?.map((item) => `${item?.name}`) ?? [],
    backOptions: cardTempate?.back_info_data?.map((item) => `${item?.name}`) ?? [],
    type: idCardType?.label as 'STUDENT' | 'STAFF',
  };

  const [pendingPrint, setPendingPrint] = useState(false);

  const [pendingPrintAll, setPendingPrintAll] = useState(false);

  const [printing, setPrinting] = useState(false);
  const [printingAll, setPrintingAll] = useState(false);

  const idCardRef = useRef(null);

  const allIdCardRef = useRef(null);

  const reactToPrintContent = () => {
    return idCardRef.current;
  };

  const allReactToPrintContent = () => {
    return allIdCardRef.current;
  };

  const handlePrint = useReactToPrint({
    content: () => idCardRef.current,
    documentTitle: `${staffDetails?.staff} ID Card`,
    onBeforePrint: () => {
      setPrinting(true);
    },
    onAfterPrint: () => {
      setPrinting(false);
      setStaffDetails(null);
    },
    onPrintError: () => {
      setPrinting(false);
    },
  });

  const handlePrintAll = useReactToPrint({
    content: () => allIdCardRef.current,
    documentTitle: `All Staff ID Cards`,
    onBeforePrint: () => {
      setPrintingAll(true);
    },
    onAfterPrint: () => {
      setPrintingAll(false);
    },
    onPrintError: () => {
      setPrintingAll(false);
    },
  });

  useEffect(() => {
    if (pendingPrint && staffDetails && idCardRef.current) {
      handlePrint(reactToPrintContent);
      setPendingPrint(false);
    }
  }, [pendingPrint, staffDetails, handlePrint]);

  useEffect(() => {
    if (pendingPrintAll && allIdCardRef.current) {
      handlePrintAll(allReactToPrintContent);
      setPendingPrintAll(false);
    }
  }, [pendingPrintAll, handlePrintAll]);

  return (
    <Box>
      <Select
        label="Select ID Card Type"
        options={idCardTypes}
        value={idCardType}
        style={{ margin: '0 0 0 auto' }}
        onChange={setIdCardType}
      />
      {idCardType?.label === 'STUDENT' ? (
        <>
          <Box style={{ marginTop: '30px' }}>
            <Grid default="repeat(5, 1fr)">
              <Box>
                <Input placeHolder="Search by class name..." />
              </Box>
            </Grid>

            <Box pad="5px 0">
              <Table
                naked
                hasShadow
                striped
                cellPad="12px 15px"
                style={{
                  paddingBottom: '100px',
                  marginBottom: '-150px',
                }}
              >
                <table>
                  <thead>
                    <tr>
                      {columns.map((elem, index) => (
                        <th key={elem.key || index} style={{ width: elem?.width ?? 'unset' }}>
                          {elem?.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedClassLevelList?.map((level, levelIndex) =>
                      level.arms?.map((arm, armIndex) => (
                        <tr key={`${levelIndex}-${armIndex}`}>
                          <td>
                            <Text block>
                              {level?.short_name} {arm?.name}
                            </Text>
                            <Text block color={Theme.PrimaryBorderColor}>
                              {level?.name}
                            </Text>
                          </td>

                          <td>
                            <Button
                              color="#fff"
                              fontColor={Theme.PrimaryFontColor}
                              style={{ border: `0.5px solid ${Theme.PrimaryFontColor}` }}
                              onClick={() => history(`/id-card/${level?.id}/${arm?.id}`)}
                            >
                              Download
                            </Button>
                          </td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </Table>
            </Box>
          </Box>
        </>
      ) : (
        <>
          <Box style={{ marginTop: '30px' }}>
            <Button
              onClick={() => setPendingPrintAll(true)}
              loading={printingAll}
              disabled={printingAll || !allStaffs.length}
            >
              {printingAll ? 'Preparing ID Cards…' : 'Print All Staff ID Cards'}
            </Button>
            <Table
              naked
              hasShadow
              striped
              cellPad="12px 15px"
              style={{
                paddingBottom: '100px',
                marginBottom: '-150px',
              }}
            >
              <table>
                <thead>
                  <tr>
                    {staffColumns &&
                      staffColumns.map((elem, index) => {
                        return (
                          <th key={elem.key ? elem.key : index}>
                            {elem.title}
                            {['name', 'gender', 'dateCreated'].includes(elem?.key) && (
                              <i
                                className={`demo-icon ${
                                  sortConfig.key === elem.key && sortConfig.direction === 'asc'
                                    ? 'saf-arrow-up-2'
                                    : 'saf-arrow-down-1'
                                }`}
                                title={`Sort in ${
                                  sortConfig.key === elem.key && sortConfig.direction === 'asc'
                                    ? 'Descending'
                                    : 'Ascending'
                                } Order`}
                                onClick={() => handleSort(elem.key)}
                                style={{ cursor: 'pointer' }}
                              ></i>
                            )}
                          </th>
                        );
                      })}
                  </tr>
                </thead>
                <tbody>
                  {staffs &&
                    staffs.map((elem, index) => {
                      const id = elem.id;
                      const staff_id = elem.staff_id;
                      const staff_name = elem.staff;
                      const status = elem.status;
                      const profile_pic = elem.profile_pic;
                      const gender = elem.gender;
                      const staff_type = elem.staff_type;

                      return (
                        <tr key={index}>
                          <td key="staff" data-label="staff">
                            <Box
                              display="inline-flex"
                              style={{
                                alignItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Avatar
                                round
                                src={
                                  profile_pic
                                    ? profile_pic
                                    : 'https://safsims.s3.us-east-2.amazonaws.com/default.svg'
                                }
                                size="24px"
                                name={staff_name}
                              />
                              <Box style={{ marginLeft: '10px' }}>
                                <Text block>{staff_name}</Text>
                                <Text color={Theme.PrimaryColor}>{staff_id}</Text>
                              </Box>
                            </Box>
                          </td>
                          <td scope="row" data-label={'gender'}>
                            {gender}
                          </td>
                          <td scope="row" data-label={'staff_type'}>
                            {staff_type}
                          </td>
                          <td key="status" data-label="status">
                            {status === 'ACTIVE' ? (
                              <Badge color={Theme.PrimaryGreen} label="active" />
                            ) : (
                              <Badge color={Theme.PrimaryRed} label="inactive" />
                            )}
                          </td>
                          <td key="action" data-label="action">
                            <Button
                              onClick={() => {
                                setStaffDetails(elem);
                                setPendingPrint(true);
                              }}
                              loading={printing}
                              disabled={printing || !cardData}
                            >
                              {printing ? 'Preparing…' : 'Print'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </Table>
            <Box pad="20px" margin="40px 0 0 0">
              <FlexiPagination
                pageCounts={pageOptions}
                itemsDisplayed
                total={totalElements}
                pageSize={limit}
                onChange={(page) => {
                  setOffset(page - 1);
                }}
                changePageSize={({ value }) => setLimit(value)}
                current={page}
              />
            </Box>
            <PrintCard ref={idCardRef}>
              <Box className="print-no-break" pad="10px" style={{ display: 'flex', gap: '20px' }}>
                <FrontCard data={cardData} profile={staffDetails} />
                <BackCard data={cardData} />
              </Box>
            </PrintCard>
            {allStaffs?.map((item, index) => (
              <PrintCard ref={allIdCardRef}>
                <Box>
                  {allStaffs?.map((item) => (
                    <Box
                      key={item.id}
                      className="print-no-break"
                      pad="10px"
                      style={{ display: 'flex', gap: '20px' }}
                    >
                      <FrontCard data={cardData} profile={item} />
                      <BackCard data={cardData} />
                    </Box>
                  ))}
                </Box>
              </PrintCard>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
};

export default IDCardDistribution;
