import { Box, Button, Grid, Modal, ModalBody, Select, Text, TextArea } from '@flexisaf/flexibull2';
import { PrimaryInput } from 'components/Input/PrimaryInput';
import PermissionChecker from 'components/permissionChecker';
import { Theme } from 'config/theme';
import useBankAccountFetch from 'general-hooks/useBankAccountFetch';
import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import moment from 'moment';
import { lighten } from 'polished';
import { createForm } from 'rc-form';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSchoolInfo } from 'redux/configuration/selector';
import {
  select_safsims_fees_invoice_template_apply,
  select_safsims_fees_invoice_template_create,
} from 'redux/privileges/selectors';
import styled from 'styled-components';
import { FIX_ANY } from 'utils/types';
import { MonthObject, onlyNumbers, returnUpdatedList } from 'utils/utils';
import { v4 as uuidv4 } from 'uuid';

const Receipt = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 95%;
  margin: 30px auto;
  filter: drop-shadow(2px 5px 5px rgba(0, 0, 0, 0.15));

  & .header {
    position: relative;
    background-color: #fff;
    padding: 1rem;
    padding-bottom: 0;
    font-size: 1.2rem;
    font-weight: 600;
    border-radius: 5px 5px 0 0;

    &::after {
      position: absolute;
      content: '';
      height: 1px;
      border-top: 2px dashed #eee;
      left: 20px;
      right: 20px;
      bottom: -20px;
      z-index: 2;
    }
  }

  & .rip {
    position: relative;
    height: 20px;
    flex-shrink: 0;
    margin: 0 12px;
    background-color: #fff;

    &::before,
    &::after {
      position: absolute;
      content: '';
      width: 20px;
      height: 20px;
      border: 5px solid transparent;
      border-top-color: #fff;
      border-right-color: #fff;
      transform: translate(-50%, -50%) rotate(45deg);
      border-radius: 100%;
      top: 50%;
    }

    &::before {
      left: -11px;
    }

    &::after {
      right: -40px;
      transform: translate(-50%, -50%) rotate(225deg);
    }
  }

  & .body {
    background-color: #fff;
    padding: 2rem;
    border-radius: 0 0 5px 5px;

    & .class-tags {
      border: 1px solid #e5e5ec;
      padding: 20px;
      border-radius: 5px;
      margin-bottom: 30px;
    }
  }
`;

interface IProps {
  open: boolean;
  close: () => void;
  listOfItems: any[];
  listOfClassLevel: any[];
  form: any;
  fetchInvoicesTerms: (sessionId: any) => void;
  buttonLoading?: boolean;
  editInvoice: (data: any, apply: any, callback?: any) => void;
  currentTerm: string;
  currentTermName: string;
  currentInvoice: any;
  currentSession: any;
  listOfInvoices: any[];
  applyTemplate: boolean;
  allTerms: FIX_ANY[];
  refetchTemplates: () => void;
  defaultAccount: boolean;
}

const EditInvoiceTemplete = ({
  open,
  close,
  listOfItems,
  listOfClassLevel,
  form,
  fetchInvoicesTerms,
  buttonLoading,
  currentInvoice,
  editInvoice,
  refetchTemplates,
  allTerms,
  defaultAccount,
}: IProps) => {
  const { getFieldProps, getFieldError, validateFields, getFieldValue, setFieldsValue } = form;

  const { bankAccounts } = useBankAccountFetch();
  const { basic_school_information_dto } = useSelector(selectSchoolInfo);

  const isTermly = useIsTermlySetup();
  const [selectedDate, setSelectedDate] = useState<string>(moment().toISOString());

  useEffect(() => {
    if (currentInvoice && !isTermly) {
      const date = new Date(currentInvoice.year, MonthObject[currentInvoice.month], 1);
      setSelectedDate(moment(date).toISOString());
    }
  }, [currentInvoice, isTermly]);

  const templateCreate = useSelector(select_safsims_fees_invoice_template_create);
  const applyTemplate = useSelector(select_safsims_fees_invoice_template_apply);

  const invoice_items = currentInvoice?.items
    ?.filter((data) => parseInt(data.quantity) !== 0)
    .map((item, index) => {
      const id = index + 1;
      return {
        id,
        ...item,
      };
    });

  const optional_items = currentInvoice?.items
    ?.filter((data) => parseInt(data.quantity) === 0)
    .map((item, index) => {
      const id = index + 1;
      return {
        id,
        ...item,
      };
    });

  const filteredTerm: any = allTerms.filter((item) => currentInvoice.term_id === item.term_id)[0];

  const optional_invoice_items = optional_items?.length > 0 ? optional_items : null;
  const currency = basic_school_information_dto?.currency;

  const [items, setItems] = useState(invoice_items);
  const [optionalItems, setOptionalItems] = useState(optional_invoice_items);
  const [terms, setTerm] = useState(currentInvoice.terms);
  const [session_id, setSession_id] = useState(currentInvoice.session_id);
  const [class_levels, setClass_levels] = useState(currentInvoice.class_level_id);
  const [apply, setApply] = useState(false);

  const handleAddClick = () => {
    validateFields((err, values) => {
      if (!err) {
        setItems([...items, { id: uuidv4(), quantity: 1 }]);
      }
    });
  };

  const handleAddOptionalItemsClick = () => {
    const arr = optionalItems ? optionalItems : [];
    const startObj = arr.length > 0 ? { id: arr[arr.length - 1].id + 1 } : { id: 1 };
    setOptionalItems([...arr, startObj]);
  };

  const handleRemoveClick = (id) => {
    const list = items.filter((item) => item.id !== id);
    setItems([...list]);
  };

  const handleRemoveOptionalItemsClick = (index) => {
    const list = [...optionalItems];
    list.splice(index, 1);
    setOptionalItems(list);
  };

  const handleSession = (sessionId) => {
    setTerm([]);
    fetchInvoicesTerms(sessionId);
    setSession_id(sessionId);
  };

  const handleClassLevel = (e, classLevel) => {
    e.stopPropagation();

    if (e.target.checked) {
      const data = {
        class_level_id: classLevel.id,
        short_name: classLevel.short_name,
        name: classLevel.name,
      };
      setClass_levels([...class_levels, data]);
    } else {
      const filteredClass_levels = class_levels.filter((item) => {
        return item.class_level_id !== classLevel.id;
      });

      setClass_levels(filteredClass_levels);
    }
  };

  const handleTerms = (e, term) => {
    e.stopPropagation();

    if (e.target.checked) {
      const data = {
        session_id: term.session.session_id,
        term_id: term.term_id,
      };
      setTerm([...terms, data]);
    } else {
      const filteredTerms = terms.filter((item) => {
        return item.term_id !== term.term_id;
      });
      setTerm(filteredTerms);
    }
  };

  const handleItem = (item_id, id) => {
    const invoiceItem = listOfItems.find((item) => item.id === item_id);
    const filteredRenderItem = items.find((item) => item.id === id);
    if (filteredRenderItem) {
      filteredRenderItem.payable_item = invoiceItem;
      const list = returnUpdatedList(filteredRenderItem, items, 'id');
      setItems([...list]);
    }
  };

  const handleOptionalItem = (item_id, index, id) => {
    const filteredItem = listOfItems.filter((item) => {
      return item.id === item_id;
    })[0];
    const filteredRenderItem = optionalItems.filter((item) => {
      return item.id === id;
    })[0];
    filteredRenderItem.item = filteredItem;
    filteredRenderItem.quantity = 0;
    optionalItems.splice(index, 1, filteredRenderItem);
    setOptionalItems(optionalItems);
  };

  const handleItemAmount = (e, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.unit_price = Number(e.target.value);
    filteredRenderItem.total_amount = filteredRenderItem.quantity
      ? filteredRenderItem.unit_price * filteredRenderItem.quantity
      : filteredRenderItem.unit_price;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const handleItemCategory = (category, id) => {
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.item_type = category;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const handleOptionalItemAmount = (e, index, id) => {
    e.stopPropagation();
    e.target.value = Number(e.target.value.replace(/[^0-9]/gi, ''));
    const filteredRenderItem = optionalItems.filter((item) => {
      return item.id === id;
    })[0];
    filteredRenderItem.unit_price = e.target.value;
    filteredRenderItem.quantity = 0;
    optionalItems.splice(index, 1, filteredRenderItem);
    setOptionalItems(optionalItems);
  };

  const handleItemQuantity = (e, id) => {
    e.stopPropagation();
    const filteredRenderItem = items.find((item) => item.id === id);
    filteredRenderItem.quantity = Number(e.target.value);
    filteredRenderItem.total_amount = filteredRenderItem.unit_price
      ? filteredRenderItem.unit_price * filteredRenderItem.quantity
      : 0;
    const list = returnUpdatedList(filteredRenderItem, items, 'id');
    setItems([...list]);
  };

  const itemsList = listOfItems?.filter(
    ({ id: id1 }) => !items?.some((item) => item && item.payable_item?.id === id1),
  );
  const optional_Items = optionalItems
    ? listOfItems.filter(
        ({ id: id1 }) =>
          !optionalItems.some(({ item }) => item && item.id === id1) &&
          !items.some(({ item }) => item && item.id === id1),
      )
    : [];
  const optionalItemsList = optional_Items.filter(({ school_fees_item }) => !school_fees_item);

  const handleSave = (status) => {
    setApply(status);
    validateFields((err, values) => {
      if (!err) {
        const editedItem = items?.map((x) => ({
          item_id: x.payable_item.id,
          quantity: x.quantity,
          unit_price: x.unit_price,
          item_type: x.item_type,
        }));

        const data = {
          notes: values.description,
          term_id: currentInvoice?.term_id,
          class_level_id: class_levels.class_level_id,
          items: [...editedItem],
          apply: status,
          month: !isTermly ? currentInvoice?.month : null,
          year: !isTermly ? currentInvoice?.year : null,
        };
        editInvoice(data, status, refetchTemplates);
      }
    });
  };

  const handleTermCheck = (elem) => {
    const filteredClass = terms.filter((item) => {
      return item.term_id === elem.term_id;
    })[0];
    if (filteredClass) {
      return true;
    } else {
      return false;
    }
  };
  let errors;
  return (
    <Modal center={false} open={open} onClose={close}>
      <ModalBody width="55vw">
        <Box pad="30px">
          <Text size="20px">Edit Invoice Template</Text>
          <Box margin="10px 0px" style={{ maxWidth: '200px' }}>
            <Box
              pad="10px 15px"
              background={lighten(0.45, Theme.PrimaryColor)}
              style={{ borderRadius: '50px' }}
            >
              <Text color={Theme.PrimaryFontColor}>
                <i className="saf-calendar-1" />
                {isTermly ? (
                  <>
                    {' '}
                    {filteredTerm?.school_term_definition?.term_definition.description} /{' '}
                    {filteredTerm?.session?.id}{' '}
                  </>
                ) : (
                  <>
                    {' '}
                    {currentInvoice?.month} / {currentInvoice?.year}{' '}
                  </>
                )}
              </Text>
            </Box>
          </Box>
          {!defaultAccount && (
            <Box>
              <Text block style={{ color: Theme.PrimaryRed }}>
                <i>* Note: Please create a default bank account in order to apply invoices</i>
              </Text>
            </Box>
          )}
          <Receipt>
            <div className="body" style={{ borderRadius: '5px 5px 0 0' }}>
              <Text bold size="13px">
                Invoice Template Content
              </Text>

              <p style={{ fontSize: '13px' }}>
                Items that are set as compulsory will be available in every student's invoice in the
                level selected below.{' '}
              </p>

              {items?.map((item) => (
                <Box pad="30px 0 10px 0" key={item.id}>
                  <Grid default="25% 15% 10% 15% 20% 5%">
                    <Box>
                      <Select
                        label="Item"
                        placeholder="Select Item"
                        block
                        name={`item${item.id}`}
                        options={itemsList.map((item) => {
                          return {
                            label: `${item.name} ${item.collectible ? '(collectible)' : ''}`,
                            value: item.id,
                          };
                        })}
                        error={
                          (errors = getFieldError(`item${item.id}`) ? 'Item is required' : null)
                        }
                        {...getFieldProps(`item${item.id}`, {
                          name: `item${item.id}`,
                          initialValue: item.payable_item
                            ? {
                                label: item.payable_item?.name,
                                value: item.payable_item?.id,
                              }
                            : '',
                          onChange: (e) => handleItem(e.value, item.id),
                          rules: [{ required: true }],
                        })}
                      />
                    </Box>

                    <PrimaryInput
                      currency={currency ?? 'NGN'}
                      hideCurrencyLabel
                      type="currency"
                      label="Unit Price"
                      name={`unit_price${item.id}`}
                      error={
                        (errors = getFieldError(`unit_price${item.id}`)
                          ? 'Price is required'
                          : null)
                      }
                      {...getFieldProps(`unit_price${item.id}`, {
                        name: `unit_price${item.id}`,
                        initialValue: item.unit_price,
                        onChange: (e) => handleItemAmount(e, item.id),
                        rules: [{ required: true }],
                      })}
                    />

                    <PrimaryInput
                      type="number"
                      onKeyUp={(e) => onlyNumbers(e)}
                      label="Qty"
                      name={`quantity${item.id}`}
                      error={
                        (errors = getFieldError(`quantity${item.id}`)
                          ? 'Quantity is required'
                          : null)
                      }
                      {...getFieldProps(`quantity${item.id}`, {
                        name: `quantity${item.id}`,
                        initialValue: item.quantity,
                        onChange: (e) => handleItemQuantity(e, item.id),
                        rules: [{ required: true }],
                      })}
                    />

                    <PrimaryInput
                      currency={currency ?? 'NGN'}
                      hideCurrencyLabel
                      type="currency"
                      label="Total"
                      name={`total${item.id}`}
                      value={item.total_amount}
                      {...getFieldProps(`total${item.id}`, {
                        name: `total${item.id}`,
                        initialValue: item.unit_price ? item.quantity * item.unit_price : '',
                      })}
                    />

                    <Select
                      label="Type"
                      placeholder="Select Type"
                      block
                      name={`item_type${item.id}`}
                      options={[
                        { label: 'Compulsory', value: 'COMPULSORY' },
                        { label: 'Optional', value: 'OPTIONAL' },
                      ]}
                      error={
                        (errors = getFieldError(`item_type${item.id}`)
                          ? 'Item category is required'
                          : null)
                      }
                      {...getFieldProps(`item_type${item.id}`, {
                        name: `item_type${item.id}`,
                        initialValue: item.payable_item
                          ? { label: item.item_type, value: item.item_type }
                          : '',
                        onChange: (e) => handleItemCategory(e.value, item.id),
                        rules: [{ required: true }],
                      })}
                    />

                    {items.length > 1 && (
                      <Button
                        color={Theme.PrimaryRed}
                        pad="0"
                        onClick={() => handleRemoveClick(item.id)}
                        icon={<i className="saf-trash" style={{ fontSize: '14px' }} />}
                      ></Button>
                    )}
                  </Grid>
                </Box>
              ))}

              <Button iconLeft={<i className="flexibull-plus" />} onClick={handleAddClick}>
                Add Item
              </Button>

              <Box margin="60px 0 20px 0">
                <TextArea
                  name="Additional Note"
                  label="Additional Note"
                  width="100%"
                  height="100px"
                  placeholder="Additional Note"
                  error={(errors = getFieldError('description') ? 'Item is required' : null)}
                  {...getFieldProps('description', {
                    initialValue: currentInvoice.notes,
                    rules: [{ required: false }],
                  })}
                />
              </Box>
            </div>
            <div className="rip"></div>
            <div className="body" style={{ backgroundColor: '#f7f7f9' }}>
              <Text bold size="13px">
                Class Level
              </Text>
              <p style={{ fontSize: '13px' }}>Select a level to apply this invoice to.</p>

              <Box margin="30px 0">
                <Select
                  label=""
                  placeholder="Select Class Level"
                  block
                  disable
                  options={listOfClassLevel.map((x) => ({
                    label: x.short_name,
                    value: x.id,
                  }))}
                  {...getFieldProps(`item_class_level`, {
                    name: `item_class_level`,
                    initialValue: {
                      label: class_levels.short_name,
                      value: class_levels.class_level_id,
                    },
                    onChange: (e) => setClass_levels(e.value),
                    rules: [{ required: true }],
                  })}
                />
              </Box>
            </div>
          </Receipt>
        </Box>
        <Box pad="0 50px 20px 50px" align="right">
          <Button
            iconLeft={<i className="flexibull-angle-left" />}
            onClick={close}
            pale
            color="rgba(0,0,0,0)"
            fontColor={Theme.PrimaryGrey}
          >
            Cancel
          </Button>
          {!currentInvoice.apply && (
            <PermissionChecker permission={templateCreate}>
              <Button
                pale
                spaceRight
                onClick={() => handleSave(false)}
                progress={!apply && buttonLoading}
              >
                Edit
              </Button>
            </PermissionChecker>
          )}

          <PermissionChecker permission={applyTemplate}>
            <Button
              progress={apply && buttonLoading}
              onClick={() => handleSave(true)}
              disabled={!defaultAccount}
            >
              Edit and Apply
            </Button>
          </PermissionChecker>
        </Box>
      </ModalBody>
    </Modal>
  );
};

export default createForm()(EditInvoiceTemplete);
