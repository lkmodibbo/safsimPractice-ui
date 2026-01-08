import { Box, Button, Select, Text } from '@flexisaf/flexibull2';
import ColorSelector from 'components/colorpicker/colorSelector';
import { Theme } from 'config/theme';
import { IdCardConfigRequest } from 'generated';
import React from 'react';
import { SelectOptionType } from 'utils/types';
import { IDCardData } from './IDCardBuilder';
import { useIdCard } from './hooks/useIdCard';

interface Props {
  data: IDCardData;
  onChange: (data: IDCardData) => void;
  idCardType: SelectOptionType;
  setIdCardType: any;
}

const studentFrontOptions = [
  { label: 'Student Name', value: '{{ student_name }}' },
  { label: 'Student Photo', value: '{{ student_photo }}' },
  { label: 'Student Registration Number', value: '{{ student_registration }}' },
  { label: 'Student Class', value: '{{ student_class }}' },
];

const staffFrontOptions = [
  { label: 'Staff Name', value: '{{ staff_name }}' },
  { label: 'Staff Photo', value: '{{ staff_photo }}' },
  { label: 'Staff ID', value: '{{ staff_id }}' },
  { label: 'Staff Type', value: '{{ staff_type }}' },
];

const backDataOptions = [
  { label: 'School Name', value: '{{ school_name }}' },
  { label: 'School Logo', value: '{{ school_logo }}' },
  { label: 'School Address', value: '{{ school_address }}' },
  { label: 'School contact', value: '{{ school_contact }}' },
];

const SettingsPanel: React.FC<Props> = ({ data, onChange, idCardType, setIdCardType }) => {
  const colors = [
    Theme.PrimaryColor,
    '#6B7280',
    '#3B82F6',
    '#FB923C',
    '#EF4444',
    '#10B981',
    '#FBBF24',
    '#8B5CF6',
    '#38BDF8',
    '#000000',
    '#ffffff',
  ];

  const idCardTypes = [
    { label: 'STUDENT', value: 'STUDENT_CARD' },
    { label: 'STAFF', value: 'STAFF_CARD' },
  ];

  const frontDataOptions =
    idCardType?.value === 'STAFF_CARD' ? staffFrontOptions : studentFrontOptions;

  const dataOptions = data?.view === 'FRONT' ? frontDataOptions : backDataOptions;
  const selectedOptions = data?.view === 'FRONT' ? data?.frontOptions : data?.backOptions;

  const { loadingSave, postIdCardTemplate, putIdCardTemplate } = useIdCard();
  const onSubmit = async () => {
    const payload = {
      back_color: data?.back_color,
      back_info: data?.backOptions?.map((item, index) => ({ name: item, order: index + 1 })),
      front_color: data?.front_color,
      front_info: data?.frontOptions?.map((item, index) => ({ name: item, order: index + 1 })),
      type: data?.type,
    } as IdCardConfigRequest;

    if (data?.id) {
      // Update existing template
      putIdCardTemplate({ ...payload, id: data.id });
    } else {
      // Create a existing template
      postIdCardTemplate(payload);
    }
  };

  return (
    <Box
      style={{
        maxWidth: '350px',
        // border: `0.5px solid ${Theme.PrimaryBorderColor}`,
        borderRadius: '8px',
        boxShadow: '0 4px 14px #00000026',
      }}
    >
      <Box display="flex" pad="10px 20px" style={{ alignItems: 'center' }}>
        <Text size="18px" bold>
          Settings
        </Text>
        <Select
          placeHolder="Select Card Owner"
          options={idCardTypes}
          value={idCardType}
          style={{ margin: '0 0 0 auto' }}
          onChange={setIdCardType}
        />
      </Box>

      <Box display="flex">
        <Text
          label="Front"
          bold={data?.view === 'FRONT'}
          onClick={() => onChange({ ...data, view: 'FRONT' })}
          style={{
            width: '50%',
            padding: '10px',
            cursor: 'pointer',
            textAlign: 'center',
            borderBottom:
              data?.view === 'FRONT'
                ? `2px solid ${Theme.PrimaryColor}`
                : `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          Front
        </Text>
        <Text
          label="Back"
          bold={data?.view === 'BACK'}
          onClick={() => onChange({ ...data, view: 'BACK' })}
          style={{
            width: '50%',
            padding: '10px',
            cursor: 'pointer',
            textAlign: 'center',
            borderBottom:
              data?.view === 'BACK'
                ? `2px solid ${Theme.PrimaryColor}`
                : `1px solid ${Theme.PrimaryBorderColor}`,
          }}
        >
          Back
        </Text>
      </Box>
      <Box pad="20px">
        <Box
          margin="10px 0"
          pad="10px"
          display="flex"
          style={{
            gap: '10px',
            background: '#FAFAFA',
            borderRadius: Theme.SecondaryRadius,
            border: `0.5px solid #E4E4E7`,
          }}
        >
          <div style={{ width: '5px', borderRadius: '4px', background: '#A1A1AA' }} />
          <Text>
            <b>Tip:</b> Select the data you want to show on the{' '}
            {data?.view === 'FRONT' ? `front` : `back`} of the card
          </Text>
        </Box>
        <Box pad="10px 0">
          <Select
            block
            placeHolder="Select Display Data"
            options={dataOptions?.filter((item) => !selectedOptions?.includes(item?.value))}
            value={null}
            onChange={
              data.view === 'FRONT'
                ? (item) =>
                    onChange({ ...data, frontOptions: [...data?.frontOptions, item?.value] })
                : (item) => onChange({ ...data, backOptions: [...data?.backOptions, item?.value] })
            }
          />
        </Box>

        <Box pad="10px 0" display="flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
          <Text block style={{ width: '100%', paddingBottom: '5px' }}>
            Selected Data
          </Text>
          {selectedOptions?.map((item) => (
            <span
              style={{
                padding: '8px 10px',
                borderRadius: Theme.SecondaryRadius,
                color: '#4316CA',
                background: '#F4F1FD',
              }}
            >
              {dataOptions?.find((d_o) => d_o?.value === item)?.label}

              <span
                style={{ cursor: 'pointer', marginLeft: '15px', fontSize: '14px' }}
                onClick={
                  data.view === 'FRONT'
                    ? () =>
                        onChange({
                          ...data,
                          frontOptions: data.frontOptions?.filter((value) => value !== item),
                        })
                    : () =>
                        onChange({
                          ...data,
                          backOptions: data.backOptions?.filter((value) => value !== item),
                        })
                }
              >
                &times;
              </span>
            </span>
          ))}
        </Box>
        {data?.view === 'BACK' ? (
          <Box pad="10px 0">
            <Text block style={{ width: '100%', paddingBottom: '10px' }}>
              Back Background Colors
            </Text>
            <ColorSelector
              colors={colors}
              selectedColor={data?.back_color}
              onChange={(value) => onChange({ ...data, back_color: value })}
            />
          </Box>
        ) : null}
      </Box>

      <Box pad="10px" display="flex" style={{ gap: '10px', textAlign: 'right' }}>
        <Button
          color="#fff"
          fontColor={Theme.PrimaryFontColor}
          style={{ border: `0.5px solid ${Theme.PrimaryFontColor}`, margin: '0 0 0 auto' }}
        >
          Cancel
        </Button>
        <Button progress={loadingSave} onClick={onSubmit}>
          Save Settings
        </Button>
      </Box>
    </Box>
  );
};

export default SettingsPanel;
