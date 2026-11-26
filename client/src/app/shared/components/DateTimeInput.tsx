
import { useController, type FieldPath, type FieldValues, type UseControllerProps } from "react-hook-form";
import { DateTimePicker, type DateTimePickerProps } from "@mui/x-date-pickers";

type Props<T extends FieldValues, TOutput extends FieldValues> = UseControllerProps<T, FieldPath<T>, TOutput> & DateTimePickerProps;

export default function DateTimeInput<T extends FieldValues, TOutput extends FieldValues>(props: Props<T, TOutput>) {
  const {field, fieldState} = useController({...props});
  return (
    <DateTimePicker
      {...props}
      value={field.value ?? null}
      onChange={field.onChange}
      inputRef={field.ref}
      sx={{width: "100%"}}
      slotProps={{
        textField: {
          onBlur: field.onBlur,
          error: !!fieldState.error,
          helperText: fieldState.error?.message,
        },
      }}
    />
  );
}
