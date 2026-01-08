import useClassMemberLiteFetch from 'general-hooks/useClassMemberLiteFetch';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCurrentTerm } from 'redux/configuration/selector';

import { Box, Button } from '@flexisaf/flexibull2';
import BreadCrumbs from 'components/breadcrumb';
import useClassInformationGet from 'general-hooks/useClassInformationGet';
import { useEffect, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { IDCardData } from './IDCardBuilder';
import { BackCard, FrontCard } from './PreviewPanel';
import { useIdCard } from './hooks/useIdCard';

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
    { name: '{{ student_name }}', order: 1 },
    { name: '{{ student_photo }}', order: 2 },
    { name: '{{ student_registration }}', order: 3 },
    { name: '{{ student_class }}', order: 4 },
  ],
  type: 'STUDENT',
};

const IDCardPrintOut = () => {
  const history = useNavigate();
  const currentTerm = useSelector(selectCurrentTerm);

  const { classLevelId, armId } = useParams();

  const { loading: loadingClassInfo, classInfo } = useClassInformationGet({
    termId: currentTerm,
    armId: armId,
    classLevelId: classLevelId,
  });

  const { loading, classMembers } = useClassMemberLiteFetch({
    termId: currentTerm,
    classLevelId: classLevelId as string,
    armId: armId as string,
  });

  const { loadingFetch, fetchAllIdCardTemplate, allTemplates } = useIdCard();
  useEffect(() => {
    fetchAllIdCardTemplate({ cardType: 'STUDENT' });
  }, [fetchAllIdCardTemplate]);

  const cardTempate = allTemplates?.find((item) => item?.type === 'STUDENT') ?? dummy_Template;

  const cardData: IDCardData = {
    view: 'FRONT',
    front_color: cardTempate?.front_color ?? '',
    back_color: cardTempate?.back_color ?? '',
    frontOptions: cardTempate?.front_info_data?.map((item) => `${item?.name}`) ?? [],
    backOptions: cardTempate?.back_info_data?.map((item) => `${item?.name}`) ?? [],
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current || null,
    pageStyle: `
      @media print {
       @page { size: landscape; }
      .print-layout {
        display: grid;
        grid-template-columns: repeat(2, 1fr); /* 2 columns per row */
        grid-template-rows: repeat(2, auto); /* 2 rows per page */
        gap: 20px; /* Space between the cards */
      }

      /* Prevent page breaks inside the cards */
      .print-no-break {
        page-break-inside: avoid;
      }

      /* Make sure each card is styled well */
      .print-card {
        margin: 0;
        page-break-after: always; /* Ensure each card starts on a new page */
      }
    }
    `,
  });

  return (
    <Box pad="20px">
      <Box pad="10px 0">
        <BreadCrumbs links={[{ path: `/id-card`, text: 'ID Card' }]} last={`Print Out`} />
      </Box>
      <Box pad="10px 0" style={{ textAlign: 'right' }}>
        <Button color="#000" disabled={!componentRef.current} onClick={() => handlePrint()}>
          Print
        </Button>
      </Box>
      <Box pad="20px 0" ref={componentRef} className="print-layout">
        {classMembers?.map((item, index) => {
          return (
            <Box
              className="print-no-break"
              key={index}
              pad="10px"
              style={{ display: 'flex', gap: '20px' }}
            >
              <FrontCard
                data={cardData}
                profile={{
                  ...item?.student_lite_dto,
                  class_level_name: classInfo?.class_level?.name,
                  arm_name: classInfo?.arm?.name,
                }}
              />
              <BackCard data={cardData} />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default IDCardPrintOut;
