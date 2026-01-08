import { Box, Button, Input, Text } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import { useState } from 'react';

interface AmountDropdownProps {
  minAmount: number | undefined;
  maxAmount: number | undefined;
  setMinAmount: (val: number | undefined) => void;
  setMaxAmount: (val: number | undefined) => void;
}

const AmountDropdown = ({
  minAmount,
  maxAmount,
  setMinAmount,
  setMaxAmount,
}: AmountDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<[number, number]>([minAmount ?? 0, maxAmount ?? 200000]);

  const toggle = () => setOpen(!open);

  const reset = () => {
    setRange([0, 200000]);
    setMinAmount(undefined);
    setMaxAmount(undefined);
  };

  const apply = () => {
    setMinAmount(range[0]);
    setMaxAmount(range[1]);
    setOpen(false);
  };

  return (
    <Box style={{ position: 'relative' }}>
      <Button
        height={35}
        width={100}
        color={Theme.PrimaryFade}
        fontColor={Theme.PrimaryGrey}
        iconRight={<i className={open ? 'saf-arrow-up-2' : 'saf-arrow-down-1'} />}
        onClick={toggle}
      >
        {minAmount && maxAmount
          ? `${minAmount.toLocaleString()} - ${maxAmount.toLocaleString()}`
          : 'Amount'}
      </Button>

      {open && (
        <Box
          style={{
            position: 'absolute',
            top: '110%',
            left: 0,
            background: '#fff',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
            padding: '12px',
            minWidth: '400px',
            zIndex: 1000,
          }}
        >
          <Box
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '10px',
            }}
          >
            <Text weight="600">Filter amount</Text>
            <Text style={{ cursor: 'pointer', color: '#1890ff' }} onClick={reset}>
              Reset
            </Text>
          </Box>

          {/* Inline inputs + single slider */}
          <Box style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Input
              type="number"
              value={range[0]}
              onChange={(e: any) => setRange([Number(e.target.value), range[1]])}
              style={{ width: '100px' }}
            />

            <Slider
              range
              min={0}
              max={200000}
              step={1000}
              value={range}
              onChange={(val) => setRange(val as [number, number])}
              style={{ flex: 1, color: Theme.PrimaryColor }}
            />

            <Input
              type="number"
              value={range[1]}
              onChange={(e: any) => setRange([range[0], Number(e.target.value)])}
              style={{ width: '100px' }}
            />
          </Box>

          <Box style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
            <Button onClick={apply}>Apply</Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AmountDropdown;
