import type { FieldType } from '@echodump/contracts';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getDateOrder, parseFieldInput, toFieldInput } from '../field-values';

/** The text being typed for one field, read into a stored value on save. */
export function useFieldInput(type: FieldType, initialValue: unknown) {
  const { i18n } = useTranslation();
  const order = getDateOrder(i18n.language);
  const [text, setText] = useState(() => toFieldInput(initialValue, order));
  const [isInvalid, setIsInvalid] = useState(false);
  return {
    text,
    isInvalid,
    setText: (value: string) => {
      setText(value);
      setIsInvalid(false);
    },
    /** The value to store, or undefined (and the error shown) when the text is not valid. */
    read: (): unknown => {
      const value = parseFieldInput(type, text, order);
      setIsInvalid(value === undefined);
      return value;
    },
  };
}
