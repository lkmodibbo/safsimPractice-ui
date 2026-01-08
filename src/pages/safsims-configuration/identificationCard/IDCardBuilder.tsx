import { Theme } from 'config/theme';
import React, { useEffect, useState } from 'react';
import { SelectOptionType } from 'utils/types';
import PreviewPanel from './PreviewPanel';
import SettingsPanel from './SettingsPanel';
import { useIdCard } from './hooks/useIdCard';

export interface IDCardData {
  id?: string;
  view: 'FRONT' | 'BACK';
  front_color: string;
  back_color: string;
  frontOptions: string[];
  backOptions: string[];
  type?: 'STUDENT' | 'STAFF';
}

const IDCardBuilder: React.FC = () => {
  const [idCardType, setIdCardType] = useState<SelectOptionType>({
    label: 'STUDENT',
    value: 'STUDENT_CARD',
  });

  const [cardData, setCardData] = useState<IDCardData>({
    view: 'FRONT',
    front_color: Theme.PrimaryColor,
    frontOptions: [
      '{{ student_name }}',
      '{{ student_photo }}',
      '{{ student_registration }}',
      '{{ student_class }}',
    ],
    backOptions: ['{{ school_name }}', '{{ school_logo }}', '{{ school_address }}'],
    back_color: Theme.PrimaryColor,
    type: 'STUDENT',
  });

  const { loadingFetch, allTemplates, fetchAllIdCardTemplate } = useIdCard();

  useEffect(() => {
    if (!idCardType?.label) return;
    setCardData((prev) => ({
      ...prev,
      type: idCardType.label as 'STUDENT' | 'STAFF',
    }));
  }, [idCardType]);

  useEffect(() => {
    fetchAllIdCardTemplate({ cardType: idCardType?.label as 'STUDENT' | 'STAFF' });
  }, [fetchAllIdCardTemplate, idCardType]);

  useEffect(() => {
    const selectedTemplate = allTemplates.find((item) => item?.type === idCardType?.label);

    // ➤ If no template found → CLEAR cardData
    if (!selectedTemplate) {
      setCardData({
        id: undefined,
        view: 'FRONT',
        front_color: Theme.PrimaryColor,
        back_color: Theme.PrimaryColor,
        frontOptions: [],
        backOptions: ['{{ school_name }}', '{{ school_logo }}', '{{ school_address }}'],
        type: idCardType?.label as 'STUDENT' | 'STAFF',
      });
      return;
    }

    // ➤ If template found → APPLY template
    setCardData(() => ({
      id: selectedTemplate.id,
      view: 'FRONT',
      front_color: selectedTemplate.front_color ?? '',
      back_color: selectedTemplate.back_color ?? '',
      frontOptions: selectedTemplate.front_info_data?.map((i) => i.name ?? '') ?? [],
      backOptions: selectedTemplate.back_info_data?.map((i) => i.name ?? '') ?? [],
      type: idCardType?.label as 'STUDENT' | 'STAFF',
    }));
  }, [allTemplates, idCardType]);

  return (
    <div style={{ display: 'flex', gap: '20px', padding: '20px' }}>
      <SettingsPanel
        data={cardData}
        onChange={setCardData}
        idCardType={idCardType}
        setIdCardType={setIdCardType}
      />
      <PreviewPanel data={cardData} />
    </div>
  );
};

export default IDCardBuilder;
